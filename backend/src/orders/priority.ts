import { OrderStatus } from "../generated/prisma/enums.js";

const URGENCY_WEIGHT = 60;
const SIZE_WEIGHT = 40;
const URGENCY_WINDOW_DAYS = 30;
const LARGE_QUANTITY = 1000;
const DAY_IN_MS = 86_400_000;

interface ScoredOrder {
  quantity: number;
  status: OrderStatus;
  dueDate: Date;
  aiWorkload?: number | null;
}

export function priorityScore(order: ScoredOrder, now = new Date()): number | null {
  if (order.status === OrderStatus.COMPLETED) return null;

  const today = Date.parse(now.toISOString().slice(0, 10));
  const daysLeft = (order.dueDate.getTime() - today) / DAY_IN_MS;
  const urgency = Math.min(Math.max(1 - daysLeft / URGENCY_WINDOW_DAYS, 0), 1);
  const size = Math.min(order.quantity / LARGE_QUANTITY, 1);

  const workload = order.aiWorkload ?? size * SIZE_WEIGHT;

  return Math.round(urgency * URGENCY_WEIGHT + workload);
}
