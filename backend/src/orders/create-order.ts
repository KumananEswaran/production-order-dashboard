import { HttpError } from "../errors/http-error.js";

const MAX_NAME_LENGTH = 200;
const MAX_QUANTITY = 2_147_483_647;
const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

export interface NewOrder {
  productName: string;
  quantity: number;
  dueDate: Date;
}

function readProductName(value: unknown): string {
  const name = typeof value === "string" ? value.trim() : "";

  if (!name || name.length > MAX_NAME_LENGTH) {
    throw new HttpError(400, `productName is required, up to ${MAX_NAME_LENGTH} characters`);
  }

  return name;
}

function readQuantity(value: unknown): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > MAX_QUANTITY) {
    throw new HttpError(400, "quantity must be a positive whole number");
  }

  return value;
}

function isCalendarDate(value: string): boolean {
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function readDueDate(value: unknown): Date {
  if (typeof value !== "string" || !DATE_FORMAT.test(value) || !isCalendarDate(value)) {
    throw new HttpError(400, "dueDate must be a valid date in YYYY-MM-DD format");
  }

  if (value < new Date().toISOString().slice(0, 10)) {
    throw new HttpError(400, "dueDate must not be in the past");
  }

  return new Date(value);
}

export function parseNewOrder(body: unknown): NewOrder {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new HttpError(400, "Request body must be a JSON object");
  }

  const { productName, quantity, dueDate } = body as Record<string, unknown>;

  return {
    productName: readProductName(productName),
    quantity: readQuantity(quantity),
    dueDate: readDueDate(dueDate),
  };
}
