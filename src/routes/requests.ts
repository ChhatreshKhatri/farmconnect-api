import { Hono } from "hono";
import { mapRequestRow } from "../lib/mappers";
import { REQUEST_JOINS, REQUEST_SELECT } from "../lib/sql";
import { requireAuth, requireRoles } from "../middleware/auth";
import type { AppEnv } from "../types";

const requestRoutes = new Hono<AppEnv>();

requestRoutes.get("/", requireAuth, async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT ${REQUEST_SELECT} ${REQUEST_JOINS} ORDER BY r.RequestId DESC`
  ).all<Record<string, unknown>>();
  return c.json(results.map(mapRequestRow));
});

requestRoutes.get(
  "/user/:userId/medicines-or-feeds",
  requireAuth,
  requireRoles("Supplier", "Owner"),
  async (c) => {
    const userId = c.req.param("userId");
    const { results } = await c.env.DB.prepare(
      `SELECT ${REQUEST_SELECT} ${REQUEST_JOINS}
       WHERE r.UserId = ? AND (r.MedicineId IS NOT NULL OR r.FeedId IS NOT NULL)
       ORDER BY r.RequestId DESC`
    )
      .bind(userId)
      .all<Record<string, unknown>>();
    return c.json(results.map(mapRequestRow));
  }
);

requestRoutes.get("/user/:userId", requireAuth, requireRoles("Supplier", "Owner"), async (c) => {
  const userId = c.req.param("userId");
  const { results } = await c.env.DB.prepare(
    `SELECT ${REQUEST_SELECT} ${REQUEST_JOINS}
     WHERE r.UserId = ?
     ORDER BY r.RequestId DESC`
  )
    .bind(userId)
    .all<Record<string, unknown>>();
  return c.json(results.map(mapRequestRow));
});

requestRoutes.get("/:requestId", requireAuth, requireRoles("Supplier", "Owner"), async (c) => {
  const requestId = Number(c.req.param("requestId"));
  if (!Number.isInteger(requestId)) return c.json({ message: "Invalid request ID" }, 400);

  const row = await c.env.DB.prepare(
    `SELECT ${REQUEST_SELECT} ${REQUEST_JOINS} WHERE r.RequestId = ?`
  )
    .bind(requestId)
    .first<Record<string, unknown>>();
  if (!row) return c.text("No request with the provided ID.", 404);
  return c.json(mapRequestRow(row));
});

requestRoutes.post("/", requireAuth, requireRoles("Owner"), async (c) => {
  const body = await c.req.json<{
    RequestType: string;
    FeedId?: number | null;
    MedicineId?: number | null;
    UserId: string;
    LivestockId?: number | null;
    Quantity: number;
    Status: string;
    RequestDate: string;
  }>();

  await c.env.DB.prepare(
    `INSERT INTO Requests (RequestType, FeedId, MedicineId, UserId, LivestockId, Quantity, Status, RequestDate)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      body.RequestType,
      body.FeedId ?? null,
      body.MedicineId ?? null,
      body.UserId,
      body.LivestockId ?? null,
      Number(body.Quantity),
      body.Status,
      body.RequestDate
    )
    .run();

  return c.text("Request added successfully", 200);
});

requestRoutes.put("/:requestId", requireAuth, requireRoles("Supplier"), async (c) => {
  const requestId = Number(c.req.param("requestId"));
  if (!Number.isInteger(requestId)) return c.json({ message: "Invalid request ID" }, 400);

  const body = await c.req.json<{ Status: string }>();
  const res = await c.env.DB.prepare("UPDATE Requests SET Status = ? WHERE RequestId = ?")
    .bind(body.Status, requestId)
    .run();

  if ((res.meta.changes ?? 0) === 0) return c.text("No request with the provided ID.", 404);
  return c.text("Request updated successfully.", 200);
});

requestRoutes.delete("/:requestId", requireAuth, requireRoles("Owner"), async (c) => {
  const requestId = Number(c.req.param("requestId"));
  if (!Number.isInteger(requestId)) return c.json({ message: "Invalid request ID" }, 400);

  const res = await c.env.DB.prepare("DELETE FROM Requests WHERE RequestId = ?")
    .bind(requestId)
    .run();
  if ((res.meta.changes ?? 0) === 0) return c.text("No request with the provided ID.", 404);
  return c.text("Request deleted successfully.", 200);
});

export default requestRoutes;
