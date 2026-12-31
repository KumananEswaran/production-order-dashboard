import type { Request } from "express";
import { ipKeyGenerator, rateLimit, type Options } from "express-rate-limit";

const LOGIN_WINDOW_MS = 15 * 60 * 1000;

function createLimiter(options: Partial<Options>, error: string) {
  return rateLimit({
    ...options,
    message: { error },
    standardHeaders: "draft-8",
    legacyHeaders: false,
  });
}

function emailAndIp(req: Request): string {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  return `${ipKeyGenerator(req.ip ?? "")}:${email}`;
}

const loginFailures = { windowMs: LOGIN_WINDOW_MS, skipSuccessfulRequests: true };
const loginError = "Too many failed logins. Try again in 15 minutes.";

export const loginLimiters = [
  createLimiter({ ...loginFailures, limit: 10 }, loginError),
  createLimiter({ ...loginFailures, limit: 5, keyGenerator: emailAndIp }, loginError),
];

export const recommendationLimiter = createLimiter(
  { windowMs: 60 * 1000, limit: 5 },
  "Too many AI requests. Try again in a minute.",
);
