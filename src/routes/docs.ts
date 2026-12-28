import { Hono } from "hono";
import { swaggerUI } from "@hono/swagger-ui";
import { buildOpenApiSpec } from "../lib/openapi";
import type { AppEnv } from "../types";

const docsRoutes = new Hono<AppEnv>();

docsRoutes.get("/openapi.json", (c) => {
  const origin = new URL(c.req.url).origin;
  return c.json(buildOpenApiSpec(origin));
});

docsRoutes.get("/swagger", swaggerUI({ url: "/openapi.json" }));

export default docsRoutes;
