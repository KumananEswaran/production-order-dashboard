import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import { request } from "./request.js";

const { order, askForJson } = vi.hoisted(() => ({
  order: { create: vi.fn(), update: vi.fn() },
  askForJson: vi.fn(),
}));

vi.mock("../src/config/database.js", () => ({ prisma: { order } }));
vi.mock("../src/ai/openai.js", () => ({ askForJson }));

const validBody = { productName: "Gear Box", quantity: 25, dueDate: "2027-03-01" };

describe("POST /api/orders", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-30T12:00:00Z") });
    vi.resetAllMocks();
    order.create.mockImplementation(({ data }) => ({
      id: 9,
      status: "PENDING",
      aiWorkload: null,
      aiReason: null,
      ...data,
    }));
    askForJson.mockResolvedValue(JSON.stringify({ workload: 30, reason: "Complex assembly" }));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("creates a pending order and returns 201", async () => {
    const res = await request(app)
      .post("/api/orders")
      .send({ ...validBody, productName: "  Gear Box  ", status: "Completed" });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: 9,
      status: "Pending",
      ...validBody,
      priorityScore: 1,
      priorityReason: null,
      isEstimate: true,
    });
    expect(order.create).toHaveBeenCalledWith({
      data: { productName: "Gear Box", quantity: 25, dueDate: new Date("2027-03-01") },
    });
  });

  it("saves the AI workload after responding", async () => {
    await request(app).post("/api/orders").send(validBody);

    await vi.waitFor(() =>
      expect(order.update).toHaveBeenCalledWith({
        where: { id: 9 },
        data: { aiWorkload: 30, aiReason: "Complex assembly" },
      }),
    );
  });

  it.each([
    ["the request fails", () => askForJson.mockRejectedValue(new Error("timeout"))],
    ["the score is out of range", () => askForJson.mockResolvedValue('{"workload":90,"reason":"x"}')],
  ])("still creates the order when %s", async (_case, arrange) => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    arrange();

    const res = await request(app).post("/api/orders").send(validBody);

    expect(res.status).toBe(201);
    await vi.waitFor(() => expect(log).toHaveBeenCalled());
    expect(order.update).not.toHaveBeenCalled();
    log.mockRestore();
  });

  it.each([
    ["a blank product name", { productName: "   " }],
    ["a long product name", { productName: "a".repeat(201) }],
    ["a zero quantity", { quantity: 0 }],
    ["a fractional quantity", { quantity: 1.5 }],
    ["a text quantity", { quantity: "25" }],
    ["an impossible date", { dueDate: "2027-02-30" }],
    ["a wrong date format", { dueDate: "01/03/2027" }],
    ["a past date", { dueDate: "2026-12-29" }],
  ])("rejects %s with a 400", async (_case, override) => {
    const res = await request(app)
      .post("/api/orders")
      .send({ ...validBody, ...override });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
    expect(order.create).not.toHaveBeenCalled();
  });

  it("rejects a request without a JSON body", async () => {
    const res = await request(app).post("/api/orders");

    expect(res.status).toBe(400);
    expect(order.create).not.toHaveBeenCalled();
  });
});
