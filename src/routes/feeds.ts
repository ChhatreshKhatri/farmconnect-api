import { Hono } from "hono";
import { mapFeedRow } from "../lib/mappers";
import { USER_SELECT } from "../lib/sql";
import { requireAuth, requireRoles } from "../middleware/auth";
import type { AppEnv } from "../types";

const feedRoutes = new Hono<AppEnv>();

feedRoutes.get("/", requireAuth, requireRoles("Supplier", "Owner"), async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT f.*, ${USER_SELECT}
     FROM Feeds f
     LEFT JOIN Users u ON f.UserId = u.Id
     ORDER BY f.FeedId DESC`
  ).all<Record<string, unknown>>();
  return c.json(results.map(mapFeedRow));
});

feedRoutes.get("/user/:userId", requireAuth, requireRoles("Supplier", "Owner"), async (c) => {
  const userId = c.req.param("userId");
  const { results } = await c.env.DB.prepare(
    `SELECT f.*, ${USER_SELECT}
     FROM Feeds f
     LEFT JOIN Users u ON f.UserId = u.Id
     WHERE f.UserId = ?
     ORDER BY f.FeedId DESC`
  )
    .bind(userId)
    .all<Record<string, unknown>>();
  return c.json(results.map(mapFeedRow));
});

feedRoutes.get("/:feedId", requireAuth, requireRoles("Supplier", "Owner"), async (c) => {
  const feedId = Number(c.req.param("feedId"));
  if (!Number.isInteger(feedId)) return c.json({ message: "Invalid feed ID" }, 400);

  const row = await c.env.DB.prepare(
    `SELECT f.*, ${USER_SELECT}
     FROM Feeds f
     LEFT JOIN Users u ON f.UserId = u.Id
     WHERE f.FeedId = ?`
  )
    .bind(feedId)
    .first<Record<string, unknown>>();
  if (!row) return c.text("Cannot find any feed", 404);
  return c.json(mapFeedRow(row));
});

feedRoutes.post("/", requireAuth, requireRoles("Supplier"), async (c) => {
  const body = await c.req.json<{
    FeedName: string;
    Type: string;
    Description: string;
    Quantity: number;
    Unit: string;
    PricePerUnit: number;
    Image: string;
    UserId: string;
  }>();

  await c.env.DB.prepare(
    `INSERT INTO Feeds (FeedName, Type, Description, Quantity, Unit, PricePerUnit, Image, UserId)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      body.FeedName,
      body.Type,
      body.Description,
      Number(body.Quantity),
      body.Unit,
      Number(body.PricePerUnit),
      body.Image,
      body.UserId
    )
    .run();

  return c.text("Feed added successfully", 200);
});

feedRoutes.put("/:feedId", requireAuth, requireRoles("Supplier"), async (c) => {
  const feedId = Number(c.req.param("feedId"));
  if (!Number.isInteger(feedId)) return c.json({ message: "Invalid feed ID" }, 400);

  const body = await c.req.json<{
    FeedName: string;
    Type: string;
    Description: string;
    Quantity: number;
    Unit: string;
    PricePerUnit: number;
    Image: string;
    UserId: string;
  }>();

  const res = await c.env.DB.prepare(
    `UPDATE Feeds
     SET FeedName = ?, Type = ?, Description = ?, Quantity = ?, Unit = ?, PricePerUnit = ?, Image = ?, UserId = ?
     WHERE FeedId = ?`
  )
    .bind(
      body.FeedName,
      body.Type,
      body.Description,
      Number(body.Quantity),
      body.Unit,
      Number(body.PricePerUnit),
      body.Image,
      body.UserId,
      feedId
    )
    .run();

  if ((res.meta.changes ?? 0) === 0) return c.text("Cannot find any feed", 404);
  return c.text("Feed updated successfully", 200);
});

feedRoutes.delete("/:feedId", requireAuth, requireRoles("Supplier"), async (c) => {
  const feedId = Number(c.req.param("feedId"));
  if (!Number.isInteger(feedId)) return c.json({ message: "Invalid feed ID" }, 400);

  const res = await c.env.DB.prepare("DELETE FROM Feeds WHERE FeedId = ?").bind(feedId).run();
  if ((res.meta.changes ?? 0) === 0) return c.text("Cannot find any feed", 404);
  return c.text("Feed deleted successfully", 200);
});

export default feedRoutes;
