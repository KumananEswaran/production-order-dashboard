import { beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import { request } from "./request.js";

const order = vi.hoisted(() => ({ updateManyAndReturn: vi.fn() }));

vi.mock("../src/config/database.js", () => ({ prisma: { order } }));

const storedOrder = {
  id: 7,
  productName: "Steel Bracket",
  quantity: 500,
  status: "IN_PROGRESS",
  dueDate: new Date("2027-01-15"),
  aiWorkload: null,
  aiReason: null,
};

describe("PATCH /api/orders/:id", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    order.updateManyAndReturn.mockResolvedValue([storedOrder]);
  });

  it("updates the status and returns the order", async () => {
    const res = await request(app).patch("/api/orders/7").send({ status: "In Progress" });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      id: 7,
      productName: "Steel Bracket",
      quantity: 500,
      status: "In Progress",
      dueDate: "2027-01-15",
      priorityScore: expect.any(Number),
      priorityReason: null,
      isEstimate: true,
    });
    expect(order.updateManyAndReturn).toHaveBeenCalledWith({
      where: { id: 7 },
      data: { status: "IN_PROGRESS" },
    });
  });

  it("returns a 404 for an order that does not exist", async () => {
    order.updateManyAndReturn.mockResolvedValue([]);

    const res = await request(app).patch("/api/orders/999").send({ status: "Completed" });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Order 999 not found" });
  });

  it.each([
    ["a non-numeric ID", "/api/orders/abc", { status: "Completed" }],
    ["an unknown status", "/api/orders/7", { status: "Done" }],
    ["a missing status", "/api/orders/7", {}],
  ])("rejects %s with a 400", async (_case, url, body) => {
    const res = await request(app).patch(url).send(body);

    expect(res.status).toBe(400);
    expect(order.updateManyAndReturn).not.toHaveBeenCalled();
  });
});
