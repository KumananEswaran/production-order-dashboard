import supertest from "supertest";
import { describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import openapi from "../src/docs/openapi.json" with { type: "json" };

vi.mock("../src/config/database.js", () => ({ prisma: {} }));

describe("API docs", () => {
  it("serves Swagger UI without a login", async () => {
    const res = await supertest(app).get("/api/docs/");

    expect(res.status).toBe(200);
    expect(res.text).toContain("swagger-ui");
  });

  it("documents every API route", () => {
    const routes = Object.entries(openapi.paths).flatMap(([path, methods]) =>
      Object.keys(methods).map((method) => `${method.toUpperCase()} ${path}`),
    );

    expect(routes.sort()).toEqual([
      "GET /health",
      "GET /orders",
      "PATCH /orders/{id}",
      "POST /auth/login",
      "POST /auth/logout",
      "POST /auth/refresh",
      "POST /orders",
      "POST /orders/recommendation",
    ]);
  });
});
