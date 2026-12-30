import { HttpError } from "../errors/http-error.js";
import type { OrderStatus } from "../generated/prisma/enums.js";
import { parseStatus, STATUS_LABELS } from "./order-status.js";

const ORDER_ID = /^[1-9]\d{0,8}$/;

export function parseOrderId(value: string): number {
  if (!ORDER_ID.test(value)) {
    throw new HttpError(400, "Order ID must be a positive integer");
  }

  return Number(value);
}

export function parseStatusUpdate(body: unknown): OrderStatus {
  const label = (body as Record<string, unknown> | null | undefined)?.status;
  const status = typeof label === "string" ? parseStatus(label) : undefined;

  if (!status) {
    const allowed = Object.values(STATUS_LABELS).join(", ");
    throw new HttpError(400, `status must be one of: ${allowed}`);
  }

  return status;
}
