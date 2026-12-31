import bcrypt from "bcryptjs";
import { Router, type CookieOptions } from "express";
import { prisma } from "../config/database.js";
import { HttpError } from "../errors/http-error.js";
import { loginLimiters } from "../middleware/rate-limit.js";
import { signToken, verifyToken } from "./tokens.js";

const COOKIE_NAME = "refreshToken";
const COOKIE_MAX_AGE = 30 * 24 * 60 * 60 * 1000;

function cookieOptions(): CookieOptions {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/api/auth",
  };
}

async function findUserByCredentials(body: unknown) {
  const { email, password } = (body ?? {}) as Record<string, unknown>;

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    throw new HttpError(400, "Email and password are required");
  }

  const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, "Invalid email or password");
  }

  return user;
}

export const authRouter = Router();
authRouter.use("/login", loginLimiters);

authRouter.post("/login", async (req, res) => {
  const { id } = await findUserByCredentials(req.body);
  const refreshToken = await signToken(id, "refresh");

  res.cookie(COOKIE_NAME, refreshToken, { ...cookieOptions(), maxAge: COOKIE_MAX_AGE });
  res.json({ accessToken: await signToken(id, "access") });
});

authRouter.post("/refresh", async (req, res) => {
  const userId = await verifyToken(req.cookies?.[COOKIE_NAME] ?? "", "refresh").catch(() => {
    throw new HttpError(401, "Please log in again");
  });

  res.json({ accessToken: await signToken(userId, "access") });
});

authRouter.post("/logout", (_req, res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions());
  res.status(204).end();
});
