import { describe, expect, it } from "vitest";
import { priorityScore } from "../src/orders/priority.js";

const now = new Date("2026-12-31T12:00:00Z");

function score(quantity: number, dueDate: string, status: "PENDING" | "COMPLETED" = "PENDING") {
  return priorityScore({ quantity, status, dueDate: new Date(dueDate) }, now);
}

describe("priorityScore", () => {
  it("ranks a closer due date higher", () => {
    expect(score(100, "2027-01-02")).toBeGreaterThan(score(100, "2027-01-20")!);
  });

  it("ranks a larger quantity higher", () => {
    expect(score(800, "2027-01-20")).toBeGreaterThan(score(100, "2027-01-20")!);
  });

  it("stays between 0 and 100", () => {
    expect(score(5000, "2026-12-01")).toBe(100);
    expect(score(1, "2027-06-01")).toBe(0);
  });

  it("uses the AI workload in place of the quantity rule", () => {
    const order = { quantity: 1, status: "PENDING" as const, dueDate: new Date("2027-06-01") };

    expect(priorityScore({ ...order, aiWorkload: 35 }, now)).toBe(35);
  });

  it("gives no score to a completed order", () => {
    expect(score(500, "2027-01-02", "COMPLETED")).toBeNull();
  });
});
