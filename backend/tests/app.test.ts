import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";

vi.mock("../src/config/database.js", () => ({ prisma: {} }));

describe("app error handling", () => {
  it("returns a JSON 404 for an unknown route", async () => {
    const res = await request(app).get("/nope");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Route GET /nope not found" });
  });

  it("returns a JSON 400 for a malformed request body", async () => {
    const res = await request(app)
      .post("/nope")
      .set("Content-Type", "application/json")
      .send("{bad");

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });
});
