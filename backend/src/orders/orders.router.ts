import { Router } from "express";
import { parseListQuery } from "./list-query.js";
import { listOrders } from "./orders.service.js";

export const ordersRouter = Router();

ordersRouter.get("/", async (req, res) => {
  res.json(await listOrders(parseListQuery(req.query)));
});
