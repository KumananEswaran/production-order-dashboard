import { prisma } from "../config/database.js";
import { HttpError } from "../errors/http-error.js";
import type { Order, Prisma } from "../generated/prisma/client.js";
import type { OrderStatus } from "../generated/prisma/enums.js";
import type { NewOrder } from "./create-order.js";
import type { ListQuery } from "./list-query.js";
import { STATUS_LABELS } from "./order-status.js";
import { priorityScore } from "./priority.js";
import { scoreWorkload } from "./workload.service.js";

const ORDER_ID = /^[1-9]\d{0,8}$/;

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

function searchFilter(search?: string): Prisma.OrderWhereInput {
  if (!search) return {};

  const byName = { productName: { contains: search, mode: "insensitive" as const } };
  if (!ORDER_ID.test(search)) return byName;

  return { OR: [byName, { id: Number(search) }] };
}

async function countByStatus(where: Prisma.OrderWhereInput = {}) {
  const groups = await prisma.order.groupBy({ by: ["status"], where, _count: true });
  const counts = { Pending: 0, "In Progress": 0, Completed: 0 };
  for (const group of groups) counts[STATUS_LABELS[group.status]] = group._count;
  return counts;
}

function findByDueDate(where: Prisma.OrderWhereInput, skip: number, take: number) {
  const direction = where.status === "COMPLETED" ? "desc" : "asc";
  return prisma.order.findMany({
    where,
    orderBy: [{ dueDate: direction }, { id: direction }],
    skip,
    take,
  });
}

async function findOpenThenCompleted(
  filter: Prisma.OrderWhereInput,
  skip: number,
  take: number,
  openTotal: number,
) {
  const openWhere = { ...filter, status: { not: "COMPLETED" as const } };
  const open = skip < openTotal ? await findByDueDate(openWhere, skip, take) : [];
  if (open.length === take) return open;

  const completedWhere = { ...filter, status: "COMPLETED" as const };
  const completedSkip = Math.max(0, skip - openTotal);
  const completed = await findByDueDate(completedWhere, completedSkip, take - open.length);
  return [...open, ...completed];
}

export async function listOrders({ page, limit, status, search }: ListQuery) {
  const filter = searchFilter(search);
  const counts = await countByStatus();
  const matches = search ? await countByStatus(filter) : counts;
  const openTotal = matches.Pending + matches["In Progress"];
  const total = status ? matches[STATUS_LABELS[status]] : openTotal + matches.Completed;
  const skip = (page - 1) * limit;
  const orders = status
    ? await findByDueDate({ ...filter, status }, skip, limit)
    : await findOpenThenCompleted(filter, skip, limit, openTotal);

  return {
    data: orders.map(toOrderResponse),
    meta: { page, limit, total, totalPages: Math.ceil(total / limit), counts },
  };
}
