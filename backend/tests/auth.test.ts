import bcrypt from "bcryptjs";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import { signToken } from "../src/auth/tokens.js";

const findUnique = vi.hoisted(() => vi.fn());

vi.mock("../src/config/database.js", () => ({ prisma: { user: { findUnique } } }));

process.env.JWT_SECRET = "test-secret-that-is-at-least-32-characters";

const passwordHash = await bcrypt.hash("demo-password", 4);
const login = (password: string) =>
  request(app).post("/api/auth/login").send({ email: "Demo@Example.com", password });

describe("authentication", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    findUnique.mockResolvedValue({ id: 1, email: "demo@example.com", passwordHash });
  });

  it("logs in and sets an httpOnly refresh cookie", async () => {
    const res = await login("demo-password");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ accessToken: expect.any(String) });
    expect(res.headers["set-cookie"]?.[0]).toMatch(/^refreshToken=.+HttpOnly/);
  });

  it("rejects a wrong password with a 401", async () => {
    const res = await login("wrong");

    expect(res.status).toBe(401);
    expect(res.headers["set-cookie"]).toBeUndefined();
  });

  it("protects the order routes", async () => {
    const res = await request(app).get("/api/orders");

    expect(res.status).toBe(401);
  });

  it("does not accept a refresh token as an access token", async () => {
    const res = await request(app)
      .get("/api/orders")
      .set("Authorization", `Bearer ${await signToken(1, "refresh")}`);

    expect(res.status).toBe(401);
  });

  it("issues a new access token from the refresh cookie", async () => {
    const cookie = `refreshToken=${await signToken(1, "refresh")}`;

    const res = await request(app).post("/api/auth/refresh").set("Cookie", cookie);

    expect(res.body).toEqual({ accessToken: expect.any(String) });
  });

  it("rejects a refresh without a cookie", async () => {
    const res = await request(app).post("/api/auth/refresh");

    expect(res.status).toBe(401);
  });

  it("clears the cookie on logout", async () => {
    const res = await request(app).post("/api/auth/logout");

    expect(res.status).toBe(204);
    expect(res.headers["set-cookie"]?.[0]).toMatch(/^refreshToken=;/);
  });
});
