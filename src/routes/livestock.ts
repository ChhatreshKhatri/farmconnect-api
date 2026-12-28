import { Hono } from "hono";
import { mapLivestockRow } from "../lib/mappers";
import { USER_SELECT } from "../lib/sql";
import { requireAuth, requireRoles } from "../middleware/auth";
import type { AppEnv } from "../types";

const livestockRoutes = new Hono<AppEnv>();

livestockRoutes.use("*", requireAuth, requireRoles("Owner"));

livestockRoutes.get("/", async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT l.*, ${USER_SELECT}
     FROM Livestocks l
     LEFT JOIN Users u ON l.UserId = u.Id
     ORDER BY l.LivestockId DESC`
  ).all<Record<string, unknown>>();
  return c.json(results.map(mapLivestockRow));
});

livestockRoutes.get("/user/:userId", async (c) => {
  const userId = c.req.param("userId");
  const { results } = await c.env.DB.prepare(
    `SELECT l.*, ${USER_SELECT}
     FROM Livestocks l
     LEFT JOIN Users u ON l.UserId = u.Id
     WHERE l.UserId = ?
     ORDER BY l.LivestockId DESC`
  )
    .bind(userId)
    .all<Record<string, unknown>>();
  return c.json(results.map(mapLivestockRow));
});

livestockRoutes.get("/:livestockId", async (c) => {
  const livestockId = Number(c.req.param("livestockId"));
  if (!Number.isInteger(livestockId)) return c.json({ message: "Invalid livestock ID" }, 400);

  const row = await c.env.DB.prepare(
    `SELECT l.*, ${USER_SELECT}
     FROM Livestocks l
     LEFT JOIN Users u ON l.UserId = u.Id
     WHERE l.LivestockId = ?`
  )
    .bind(livestockId)
    .first<Record<string, unknown>>();
  if (!row) return c.json({ message: "Cannot find any livestock with the specified ID" }, 404);
  return c.json(mapLivestockRow(row));
});

livestockRoutes.post("/", async (c) => {
  const body = await c.req.json<{
    Name: string;
    Species: string;
    Age: number;
    Breed: string;
    HealthCondition?: string | null;
    Location: string;
    VaccinationStatus: string;
    UserId: string;
  }>();

  await c.env.DB.prepare(
    `INSERT INTO Livestocks (Name, Species, Age, Breed, HealthCondition, Location, VaccinationStatus, UserId)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      body.Name,
      body.Species,
      Number(body.Age),
      body.Breed,
      body.HealthCondition ?? null,
      body.Location,
      body.VaccinationStatus,
      body.UserId
    )
    .run();

  return c.json({ message: "Livestock added successfully" }, 200);
});

livestockRoutes.put("/:livestockId", async (c) => {
  const livestockId = Number(c.req.param("livestockId"));
  if (!Number.isInteger(livestockId)) return c.json({ message: "Invalid livestock ID" }, 400);

  const body = await c.req.json<{
    Name: string;
    Species: string;
    Age: number;
    Breed: string;
    HealthCondition?: string | null;
    Location: string;
    VaccinationStatus: string;
    UserId: string;
  }>();

  const res = await c.env.DB.prepare(
    `UPDATE Livestocks
     SET Name = ?, Species = ?, Age = ?, Breed = ?, HealthCondition = ?, Location = ?, VaccinationStatus = ?, UserId = ?
     WHERE LivestockId = ?`
  )
    .bind(
      body.Name,
      body.Species,
      Number(body.Age),
      body.Breed,
      body.HealthCondition ?? null,
      body.Location,
      body.VaccinationStatus,
      body.UserId,
      livestockId
    )
    .run();

  if ((res.meta.changes ?? 0) === 0) {
    return c.json({ message: "Cannot find any livestock with the specified ID" }, 404);
  }
  return c.json({ message: "Livestock updated successfully" }, 200);
});

livestockRoutes.delete("/:livestockId", async (c) => {
  const livestockId = Number(c.req.param("livestockId"));
  if (!Number.isInteger(livestockId)) return c.json({ message: "Invalid livestock ID" }, 400);

  const res = await c.env.DB.prepare("DELETE FROM Livestocks WHERE LivestockId = ?")
    .bind(livestockId)
    .run();
  if ((res.meta.changes ?? 0) === 0) {
    return c.json({ message: "Cannot find any livestock with the specified ID" }, 404);
  }
  return c.json({ message: "Livestock deleted successfully" }, 200);
});

export default livestockRoutes;
