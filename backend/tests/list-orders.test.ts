import { beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import { request } from "./request.js";

const order = vi.hoisted(() => ({ findMany: vi.fn(), count: vi.fn() }));

vi.mock("../src/config/database.js", () => ({ prisma: { order } }));

describe("GET /api/orders", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    order.findMany.mockResolvedValue([]);
    order.count.mockResolvedValue(0);
  });

  it("returns formatted orders with pagination details", async () => {
    order.findMany.mockResolvedValue([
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
    order.count.mockResolvedValue(41);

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
      meta: { page: 1, limit: 20, total: 41, totalPages: 3 },
    });
  });

  it("applies the page, limit and status filter", async () => {
    await request(app).get("/api/orders?page=3&limit=10&status=In%20Progress");

    expect(order.findMany).toHaveBeenCalledWith({
      where: { status: "IN_PROGRESS" },
      orderBy: { id: "desc" },
      skip: 20,
      take: 10,
    });
  });

  it.each(["page=0", "page=abc", "limit=101", "status=Done", "page=1&page=2"])(
    "rejects %s with a 400",
    async (query) => {
      const res = await request(app).get(`/api/orders?${query}`);

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("error");
      expect(order.findMany).not.toHaveBeenCalled();
    },
  );
});
