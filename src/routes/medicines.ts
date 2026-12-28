import { Hono } from "hono";
import { mapMedicineRow } from "../lib/mappers";
import { USER_SELECT } from "../lib/sql";
import { requireAuth, requireRoles } from "../middleware/auth";
import type { AppEnv } from "../types";

const medicineRoutes = new Hono<AppEnv>();

medicineRoutes.get("/", requireAuth, requireRoles("Supplier", "Owner"), async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT m.*, ${USER_SELECT}
     FROM Medicines m
     LEFT JOIN Users u ON m.UserId = u.Id
     ORDER BY m.MedicineId DESC`
  ).all<Record<string, unknown>>();
  return c.json(results.map(mapMedicineRow));
});

medicineRoutes.get("/user/:userId", requireAuth, requireRoles("Supplier"), async (c) => {
  const userId = c.req.param("userId");
  const { results } = await c.env.DB.prepare(
    `SELECT m.*, ${USER_SELECT}
     FROM Medicines m
     LEFT JOIN Users u ON m.UserId = u.Id
     WHERE m.UserId = ?
     ORDER BY m.MedicineId DESC`
  )
    .bind(userId)
    .all<Record<string, unknown>>();
  return c.json(results.map(mapMedicineRow));
});

medicineRoutes.get("/:medicineId", requireAuth, requireRoles("Supplier", "Owner"), async (c) => {
  const medicineId = Number(c.req.param("medicineId"));
  if (!Number.isInteger(medicineId)) return c.json({ message: "Invalid medicine ID" }, 400);

  const row = await c.env.DB.prepare(
    `SELECT m.*, ${USER_SELECT}
     FROM Medicines m
     LEFT JOIN Users u ON m.UserId = u.Id
     WHERE m.MedicineId = ?`
  )
    .bind(medicineId)
    .first<Record<string, unknown>>();
  if (!row) return c.text("Cannot find any medicine", 404);
  return c.json(mapMedicineRow(row));
});

medicineRoutes.post("/", requireAuth, requireRoles("Supplier"), async (c) => {
  const body = await c.req.json<{
    MedicineName: string;
    Brand: string;
    Category: string;
    Description: string;
    Quantity: number;
    Unit: string;
    PricePerUnit: number;
    Image: string;
    UserId: string;
  }>();

  const existing = await c.env.DB.prepare(
    "SELECT MedicineId FROM Medicines WHERE MedicineName = ? AND Brand = ?"
  )
    .bind(body.MedicineName, body.Brand)
    .first<{ MedicineId: number }>();

  if (existing) {
    return c.json({ message: "Medicine with the same name and brand already exists" }, 409);
  }

  await c.env.DB.prepare(
    `INSERT INTO Medicines (MedicineName, Brand, Category, Description, Quantity, Unit, PricePerUnit, Image, UserId)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      body.MedicineName,
      body.Brand,
      body.Category,
      body.Description,
      Number(body.Quantity),
      body.Unit,
      Number(body.PricePerUnit),
      body.Image,
      body.UserId
    )
    .run();

  return c.text("Medicine added successfully", 200);
});

medicineRoutes.put("/:medicineId", requireAuth, requireRoles("Supplier"), async (c) => {
  const medicineId = Number(c.req.param("medicineId"));
  if (!Number.isInteger(medicineId)) return c.json({ message: "Invalid medicine ID" }, 400);

  const body = await c.req.json<{
    MedicineName: string;
    Brand: string;
    Category: string;
    Description: string;
    Quantity: number;
    Unit: string;
    PricePerUnit: number;
    Image: string;
    UserId: string;
  }>();

  const res = await c.env.DB.prepare(
    `UPDATE Medicines
     SET MedicineName = ?, Brand = ?, Category = ?, Description = ?, Quantity = ?, Unit = ?, PricePerUnit = ?, Image = ?, UserId = ?
     WHERE MedicineId = ?`
  )
    .bind(
      body.MedicineName,
      body.Brand,
      body.Category,
      body.Description,
      Number(body.Quantity),
      body.Unit,
      Number(body.PricePerUnit),
      body.Image,
      body.UserId,
      medicineId
    )
    .run();

  if ((res.meta.changes ?? 0) === 0) return c.text("Medicine Failed to Update", 404);
  return c.text("Medicine updated successfully", 200);
});

medicineRoutes.delete("/:medicineId", requireAuth, requireRoles("Supplier"), async (c) => {
  const medicineId = Number(c.req.param("medicineId"));
  if (!Number.isInteger(medicineId)) return c.json({ message: "Invalid medicine ID" }, 400);

  const res = await c.env.DB.prepare("DELETE FROM Medicines WHERE MedicineId = ?")
    .bind(medicineId)
    .run();
  if ((res.meta.changes ?? 0) === 0) return c.text("Cannot find any medicine", 404);
  return c.text("Medicine deleted successfully", 200);
});

export default medicineRoutes;
