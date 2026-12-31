import { Router } from "express";
import swaggerUi from "swagger-ui-express";
import openapi from "./openapi.json" with { type: "json" };

export const docsRouter = Router();

docsRouter.use(
  swaggerUi.serve,
  swaggerUi.setup(openapi, { customSiteTitle: "Production Order API" }),
);
