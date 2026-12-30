import { Router } from "express";
import { parseNewOrder } from "./create-order.js";
import { parseListQuery } from "./list-query.js";
import { createOrder, listOrders } from "./orders.service.js";

export const ordersRouter = Router();

ordersRouter.get("/", async (req, res) => {
  res.json(await listOrders(parseListQuery(req.query)));
});

ordersRouter.post("/", async (req, res) => {
  res.status(201).json(await createOrder(parseNewOrder(req.body)));
});
