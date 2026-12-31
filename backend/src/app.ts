import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { authRouter } from "./auth/auth.router.js";
import { requireAuth } from "./auth/require-auth.js";
import { docsRouter } from "./docs/docs.router.js";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";
import { ordersRouter } from "./orders/orders.router.js";

export const app = express();

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS) || 1);
}

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/docs", docsRouter);
app.use("/api/auth", authRouter);
app.use("/api/orders", requireAuth, ordersRouter);

app.use(notFoundHandler);
app.use(errorHandler);
