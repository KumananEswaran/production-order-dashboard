import bcrypt from "bcryptjs";
import supertest from "supertest";
import { describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import { request } from "./request.js";

const { findUnique, findMany } = vi.hoisted(() => ({ findUnique: vi.fn(), findMany: vi.fn() }));

vi.mock("../src/config/database.js", () => ({
  prisma: { user: { findUnique }, order: { findMany } },
}));

const passwordHash = await bcrypt.hash("demo-password", 4);
findUnique.mockResolvedValue({ id: 1, passwordHash });
findMany.mockResolvedValue([]);

const login = (email: string, password: string) =>
  supertest(app).post("/api/auth/login").send({ email, password });

async function statuses(times: number, send: () => PromiseLike<{ status: number }>) {
  const results: number[] = [];
  for (let attempt = 0; attempt < times; attempt++) results.push((await send()).status);
  return results;
}

describe("rate limits", () => {
  it("does not count successful logins", async () => {
    const results = await statuses(12, () => login("busy@example.com", "demo-password"));

    expect(new Set(results)).toEqual(new Set([200]));
  });

  it("blocks an email after 5 failed logins without blocking other emails", async () => {
    const failures = await statuses(5, () => login("demo@example.com", "wrong"));
    const blocked = await login("Demo@Example.com", "demo-password");
    const other = await login("other@example.com", "demo-password");

    expect(failures).toEqual([401, 401, 401, 401, 401]);
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({ error: "Too many failed logins. Try again in 15 minutes." });
    expect(other.status).toBe(200);
  });

  it("allows 5 AI recommendations a minute", async () => {
    const recommend = () => request(app).post("/api/orders/recommendation");
    const results = await statuses(6, recommend);

    expect(results).toEqual([200, 200, 200, 200, 200, 429]);
  });
});
