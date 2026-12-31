import type { RequestHandler } from "express";
import { HttpError } from "../errors/http-error.js";
import { verifyToken } from "./tokens.js";

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];

  if (scheme !== "Bearer" || !token) {
    throw new HttpError(401, "Authentication required");
  }

  await verifyToken(token, "access").catch(() => {
    throw new HttpError(401, "Invalid or expired token");
  });
  next();
};
