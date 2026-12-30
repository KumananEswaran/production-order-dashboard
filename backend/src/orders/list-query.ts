import { HttpError } from "../errors/http-error.js";
import type { OrderStatus } from "../generated/prisma/enums.js";
import { parseStatus, STATUS_LABELS } from "./order-status.js";

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;
const POSITIVE_INTEGER = /^[1-9]\d{0,8}$/;

export interface ListQuery {
  page: number;
  limit: number;
  status?: OrderStatus;
}

function readInteger(value: unknown, name: string, fallback: number): number {
  if (value === undefined) return fallback;

  if (typeof value !== "string" || !POSITIVE_INTEGER.test(value)) {
    throw new HttpError(400, `${name} must be a positive integer`);
  }

  return Number(value);
}

function readStatus(value: unknown): OrderStatus | undefined {
  if (value === undefined) return undefined;

  const status = typeof value === "string" ? parseStatus(value) : undefined;

  if (!status) {
    const allowed = Object.values(STATUS_LABELS).join(", ");
    throw new HttpError(400, `status must be one of: ${allowed}`);
  }

  return status;
}

export function parseListQuery(query: Record<string, unknown>): ListQuery {
  const limit = readInteger(query.limit, "limit", DEFAULT_LIMIT);

  if (limit > MAX_LIMIT) {
    throw new HttpError(400, `limit must not exceed ${MAX_LIMIT}`);
  }

  return {
    page: readInteger(query.page, "page", 1),
    limit,
    status: readStatus(query.status),
  };
}
