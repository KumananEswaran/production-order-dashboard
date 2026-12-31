import { Router } from "express";
import { recommendationLimiter } from "../middleware/rate-limit.js";
import { parseNewOrder } from "./create-order.js";
import { parseListQuery } from "./list-query.js";
import { createOrder, listOrders, updateOrderStatus } from "./orders.service.js";
import { recommendOrders } from "./recommendation.service.js";
import { parseOrderId, parseStatusUpdate } from "./update-status.js";

export const ordersRouter = Router();

ordersRouter.get("/", async (req, res) => {
  res.json(await listOrders(parseListQuery(req.query)));
});

ordersRouter.post("/", async (req, res) => {
  res.status(201).json(await createOrder(parseNewOrder(req.body)));
});

ordersRouter.post("/recommendation", recommendationLimiter, async (_req, res) => {
  res.json(await recommendOrders());
});

ordersRouter.patch("/:id", async (req, res) => {
  const id = parseOrderId(req.params.id);
  res.json(await updateOrderStatus(id, parseStatusUpdate(req.body)));
});
