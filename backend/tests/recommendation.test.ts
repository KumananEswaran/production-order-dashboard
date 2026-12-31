import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import { request } from "./request.js";

const { findMany, askForJson } = vi.hoisted(() => ({ findMany: vi.fn(), askForJson: vi.fn() }));

vi.mock("../src/config/database.js", () => ({ prisma: { order: { findMany } } }));
vi.mock("../src/ai/openai.js", () => ({ askForJson }));
vi.mock("../src/middleware/rate-limit.js", () => {
  const skip = (_req: unknown, _res: unknown, next: () => void) => next();
  return { loginLimiters: [skip], recommendationLimiter: skip };
});

const order = {
  id: 2,
  productName: "Hydraulic Pump",
  quantity: 40,
  status: "IN_PROGRESS",
  dueDate: new Date("2027-01-08"),
};

const recommend = () => request(app).post("/api/orders/recommendation");

describe("POST /api/orders/recommendation", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
    findMany.mockResolvedValue([order]);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns the recommended orders and drops unknown or repeated IDs", async () => {
    const picks = [
      { orderId: 99, reason: "Made up" },
      { orderId: 2, reason: "Due soon" },
      { orderId: 2, reason: "Repeated" },
    ];
    askForJson.mockResolvedValue(JSON.stringify({ recommendations: picks }));

    const res = await recommend();

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      recommendations: [{ orderId: 2, productName: "Hydraulic Pump", reason: "Due soon" }],
    });
  });

  it("does not call the model when there are no open orders", async () => {
    findMany.mockResolvedValue([]);

    const res = await recommend();

    expect(res.body).toEqual({ recommendations: [] });
    expect(askForJson).not.toHaveBeenCalled();
  });

  it.each([
    ["the request fails", () => askForJson.mockRejectedValue(new Error("timeout"))],
    ["the reply is not JSON", () => askForJson.mockResolvedValue("Sure! Start with #2")],
    ["the reply names no order", () => askForJson.mockResolvedValue("{}")],
  ])("returns a 503 when %s", async (_case, arrange) => {
    arrange();

    const res = await recommend();

    expect(res.status).toBe(503);
    expect(res.body).toEqual({ error: "AI recommendation is unavailable right now" });
  });
});
