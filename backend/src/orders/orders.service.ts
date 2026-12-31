import { prisma } from "../config/database.js";
import { HttpError } from "../errors/http-error.js";
import type { Order } from "../generated/prisma/client.js";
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

export async function listOrders({ page, limit, status }: ListQuery) {
  const where = { status };
  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { id: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count({ where }),
  ]);

  return {
    data: orders.map(toOrderResponse),
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}
