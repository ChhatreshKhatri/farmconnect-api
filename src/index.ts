import { Hono } from "hono";
import { cors } from "hono/cors";
import authRoutes from "./routes/auth";
import docsRoutes from "./routes/docs";
import feedRoutes from "./routes/feeds";
import feedbackRoutes from "./routes/feedback";
import livestockRoutes from "./routes/livestock";
import medicineRoutes from "./routes/medicines";
import requestRoutes from "./routes/requests";
import type { AppEnv } from "./types";

const app = new Hono<AppEnv>();

app.use(
  "*",
  cors({
    origin: "*",
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
  })
);

app.onError((err, c) => {
  console.error(JSON.stringify({ level: "error", message: err.message, path: c.req.path }));
  return c.json({ message: "Internal server error" }, 500);
});

const healthHandler = (c: { json: (data: Record<string, string>) => Response }) =>
  c.json({
    status: "ok",
    service: "fc-api",
    runtime: "cloudflare-workers",
  });

app.get("/", healthHandler);
app.get("/api/health", healthHandler);

app.route("/", docsRoutes);
app.route("/api", authRoutes);
app.route("/api/feed", feedRoutes);
app.route("/api/medicine", medicineRoutes);
app.route("/api/livestock", livestockRoutes);
app.route("/api/request", requestRoutes);
app.route("/api/feedback", feedbackRoutes);

export default app;
