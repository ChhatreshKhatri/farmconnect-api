import { Hono } from "hono";
import { mapFeedbackRow } from "../lib/mappers";
import { USER_SELECT } from "../lib/sql";
import { requireAuth, requireRoles } from "../middleware/auth";
import type { AppEnv } from "../types";

const feedbackRoutes = new Hono<AppEnv>();

feedbackRoutes.get("/", requireAuth, requireRoles("Owner", "Supplier"), async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT fb.*, ${USER_SELECT}
     FROM Feedbacks fb
     LEFT JOIN Users u ON fb.UserId = u.Id
     ORDER BY fb.FeedbackId DESC`
  ).all<Record<string, unknown>>();
  return c.json(results.map(mapFeedbackRow));
});

feedbackRoutes.get("/user/:userId", requireAuth, requireRoles("Supplier", "Owner"), async (c) => {
  const userId = c.req.param("userId");
  const { results } = await c.env.DB.prepare(
    `SELECT fb.*, ${USER_SELECT}
     FROM Feedbacks fb
     LEFT JOIN Users u ON fb.UserId = u.Id
     WHERE fb.UserId = ?
     ORDER BY fb.FeedbackId DESC`
  )
    .bind(userId)
    .all<Record<string, unknown>>();
  return c.json(results.map(mapFeedbackRow));
});

feedbackRoutes.post("/", requireAuth, requireRoles("Owner"), async (c) => {
  const body = await c.req.json<{
    UserId: string;
    FeedbackText: string;
    Date: string;
  }>();

  await c.env.DB.prepare(
    "INSERT INTO Feedbacks (UserId, FeedbackText, Date) VALUES (?, ?, ?)"
  )
    .bind(body.UserId, body.FeedbackText, body.Date)
    .run();

  return c.text("Feedback added successfully", 201);
});

feedbackRoutes.delete("/:feedbackId", requireAuth, requireRoles("Owner"), async (c) => {
  const feedbackId = Number(c.req.param("feedbackId"));
  if (!Number.isInteger(feedbackId)) return c.json({ message: "Invalid feedback ID" }, 400);

  const res = await c.env.DB.prepare("DELETE FROM Feedbacks WHERE FeedbackId = ?")
    .bind(feedbackId)
    .run();
  if ((res.meta.changes ?? 0) === 0) return c.text("Feedback not found", 404);
  return c.text("Feedback deleted successfully", 200);
});

export default feedbackRoutes;
