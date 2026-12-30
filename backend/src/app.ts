import cors from "cors";
import express from "express";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";
import { ordersRouter } from "./orders/orders.router.js";

export const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/orders", ordersRouter);

app.use(notFoundHandler);
app.use(errorHandler);
