import type { Express } from "express";
import supertest from "supertest";
import { signToken } from "../src/auth/tokens.js";

process.env.JWT_SECRET = "test-secret-that-is-at-least-32-characters";

const token = await signToken(1, "access");

export function request(app: Express) {
  return supertest.agent(app).set("Authorization", `Bearer ${token}`);
}
