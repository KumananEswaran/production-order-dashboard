import { OrderStatus } from "../generated/prisma/enums.js";

export const STATUS_LABELS = {
  [OrderStatus.PENDING]: "Pending",
  [OrderStatus.IN_PROGRESS]: "In Progress",
  [OrderStatus.COMPLETED]: "Completed",
} as const;

export function parseStatus(label: string): OrderStatus | undefined {
  return Object.values(OrderStatus).find((status) => STATUS_LABELS[status] === label);
}
