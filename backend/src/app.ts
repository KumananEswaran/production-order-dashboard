import cors from "cors";
import express from "express";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";

export const app = express();

app.use(cors());
app.use(express.json());

// Feature routers are mounted here, above the fallback handlers.

app.use(notFoundHandler);
app.use(errorHandler);
