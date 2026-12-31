import { beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import { request } from "./request.js";

const order = vi.hoisted(() => ({ findMany: vi.fn(), groupBy: vi.fn() }));

vi.mock("../src/config/database.js", () => ({ prisma: { order } }));

describe("GET /api/orders", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    order.findMany.mockResolvedValue([]);
    order.groupBy.mockResolvedValue([]);
  });

  it("returns formatted orders with pagination details", async () => {
    order.findMany.mockResolvedValueOnce([
      {
        id: 7,
        productName: "Steel Bracket",
        quantity: 500,
        status: "IN_PROGRESS",
        dueDate: new Date("2027-01-15"),
        aiWorkload: 10,
        aiReason: "Simple part",
      },
    ]);
    order.groupBy.mockResolvedValue([
      { status: "IN_PROGRESS", _count: 30 },
      { status: "COMPLETED", _count: 11 },
    ]);

    const res = await request(app).get("/api/orders");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      data: [
        {
          id: 7,
          productName: "Steel Bracket",
          quantity: 500,
          status: "In Progress",
          dueDate: "2027-01-15",
          priorityScore: expect.any(Number),
          priorityReason: "Simple part",
          isEstimate: false,
        },
      ],
      meta: {
        page: 1,
        limit: 20,
        total: 41,
        totalPages: 3,
        counts: { Pending: 0, "In Progress": 30, Completed: 11 },
      },
    });
  });

  it("applies the page, limit and status filter", async () => {
    await request(app).get("/api/orders?page=3&limit=10&status=In%20Progress");

    expect(order.findMany).toHaveBeenCalledWith({
      where: { status: "IN_PROGRESS" },
      orderBy: [{ dueDate: "asc" }, { id: "asc" }],
      skip: 20,
      take: 10,
    });
  });

  it("lists open orders by due date, then completed ones", async () => {
    order.groupBy.mockResolvedValue([
      { status: "PENDING", _count: 12 },
      { status: "COMPLETED", _count: 30 },
    ]);
    order.findMany.mockResolvedValueOnce([
      { id: 1, status: "PENDING", dueDate: new Date("2027-01-15") },
      { id: 2, status: "PENDING", dueDate: new Date("2027-01-16") },
    ]);

    await request(app).get("/api/orders?page=2&limit=10");

    expect(order.findMany.mock.calls).toEqual([
      [expect.objectContaining({ where: { status: { not: "COMPLETED" } }, skip: 10, take: 10 })],
      [expect.objectContaining({ where: { status: "COMPLETED" }, skip: 0, take: 8 })],
    ]);
  });

  it("searches by product name or order ID and keeps overall counts", async () => {
    order.groupBy
      .mockResolvedValueOnce([{ status: "PENDING", _count: 40 }])
      .mockResolvedValueOnce([{ status: "PENDING", _count: 1 }]);

    const res = await request(app).get("/api/orders?search=%2012%20");

    expect(res.body.meta).toMatchObject({ total: 1, counts: { Pending: 40 } });
    expect(order.findMany.mock.calls[0]?.[0].where).toEqual({
      OR: [{ productName: { contains: "12", mode: "insensitive" } }, { id: 12 }],
      status: { not: "COMPLETED" },
    });
  });

  it.each(["page=0", "page=abc", "limit=101", "status=Done", "page=1&page=2", "search=a&search=b"])(
    "rejects %s with a 400",
    async (query) => {
      const res = await request(app).get(`/api/orders?${query}`);

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("error");
      expect(order.findMany).not.toHaveBeenCalled();
    },
  );
});
