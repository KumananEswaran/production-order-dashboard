import { prisma } from "../config/database.js";
import { HttpError } from "../errors/http-error.js";
import type { Order, Prisma } from "../generated/prisma/client.js";
import type { OrderStatus } from "../generated/prisma/enums.js";
import type { NewOrder } from "./create-order.js";
import type { ListQuery } from "./list-query.js";
import { STATUS_LABELS } from "./order-status.js";
import { priorityScore } from "./priority.js";
import { scoreWorkload } from "./workload.service.js";

function toOrderResponse(order: Order) {
  return {
    id: order.id,
    productName: order.productName,
    quantity: order.quantity,
    status: STATUS_LABELS[order.status],
    dueDate: order.dueDate.toISOString().slice(0, 10),
    priorityScore: priorityScore(order),
    priorityReason: order.aiReason,
    isEstimate: order.aiWorkload === null,
  };
}

export async function createOrder(data: NewOrder) {
  const order = await prisma.order.create({ data });
  void scoreWorkload(order);
  return toOrderResponse(order);
}

export async function updateOrderStatus(id: number, status: OrderStatus) {
  const [order] = await prisma.order.updateManyAndReturn({ where: { id }, data: { status } });

  if (!order) {
    throw new HttpError(404, `Order ${id} not found`);
  }

  return toOrderResponse(order);
}

async function countByStatus() {
  const groups = await prisma.order.groupBy({ by: ["status"], _count: true });
  const counts = { Pending: 0, "In Progress": 0, Completed: 0 };
  for (const group of groups) counts[STATUS_LABELS[group.status]] = group._count;
  return counts;
}

function findByDueDate(status: Prisma.OrderWhereInput["status"], skip: number, take: number) {
  const direction = status === "COMPLETED" ? "desc" : "asc";
  return prisma.order.findMany({
    where: { status },
    orderBy: [{ dueDate: direction }, { id: direction }],
    skip,
    take,
  });
}

async function findOpenThenCompleted(skip: number, take: number, openTotal: number) {
  const open = skip < openTotal ? await findByDueDate({ not: "COMPLETED" }, skip, take) : [];
  if (open.length === take) return open;

  const completedSkip = Math.max(0, skip - openTotal);
  const completed = await findByDueDate("COMPLETED", completedSkip, take - open.length);
  return [...open, ...completed];
}

export async function listOrders({ page, limit, status }: ListQuery) {
  const counts = await countByStatus();
  const openTotal = counts.Pending + counts["In Progress"];
  const total = status ? counts[STATUS_LABELS[status]] : openTotal + counts.Completed;
  const skip = (page - 1) * limit;
  const orders = status
    ? await findByDueDate(status, skip, limit)
    : await findOpenThenCompleted(skip, limit, openTotal);

  return {
    data: orders.map(toOrderResponse),
    meta: { page, limit, total, totalPages: Math.ceil(total / limit), counts },
  };
}
