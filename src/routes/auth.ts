import { Hono } from "hono";
import { hashPassword, signJwt, verifyPassword } from "../lib/auth";
import type { AppEnv, UserRole } from "../types";

const authRoutes = new Hono<AppEnv>();

authRoutes.post("/register", async (c) => {
  const body = await c.req.json<{
    Email?: string;
    Password?: string;
    Username?: string;
    MobileNumber?: string;
    UserRole?: string;
  }>();

  const email = body.Email?.trim() ?? "";
  const password = body.Password ?? "";
  const username = body.Username?.trim() ?? "";
  const mobileNumber = body.MobileNumber?.trim() ?? "";
  const userRole = body.UserRole?.trim() ?? "";

  if (!email || !password || !username || !mobileNumber || !userRole) {
    return c.json({ message: "All registration fields are required." }, 400);
  }
  if (userRole !== "Owner" && userRole !== "Supplier") {
    return c.json({ message: "UserRole must be either Owner or Supplier." }, 400);
  }

  const existing = await c.env.DB.prepare("SELECT Id FROM Users WHERE Email = ?")
    .bind(email)
    .first<{ Id: string }>();
  if (existing) {
    return c.json({ message: "User already exists." }, 409);
  }

  const userId = crypto.randomUUID();
  const { hash, salt } = await hashPassword(password);

  await c.env.DB.prepare(
    `INSERT INTO Users (Id, Name, UserName, Email, PhoneNumber, UserRole, PasswordHash, PasswordSalt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(userId, username, username, email, mobileNumber, userRole, hash, salt)
    .run();

  return c.json({ message: "User created successfully!" }, 200);
});

authRoutes.post("/login", async (c) => {
  const body = await c.req.json<{ Email?: string; Password?: string }>();
  const email = body.Email?.trim() ?? "";
  const password = body.Password ?? "";

  if (!email || !password) {
    return c.json({ message: "Email and password are required." }, 400);
  }

  const user = await c.env.DB.prepare(
    `SELECT Id, UserName, UserRole, PasswordHash, PasswordSalt
     FROM Users WHERE Email = ?`
  )
    .bind(email)
    .first<{
      Id: string;
      UserName: string;
      UserRole: UserRole;
      PasswordHash: string;
      PasswordSalt: string;
    }>();

  if (!user) {
    return c.json({ message: "Invalid Email" }, 401);
  }

  const valid = await verifyPassword(password, user.PasswordHash, user.PasswordSalt);
  if (!valid) {
    return c.json({ message: "Invalid password" }, 401);
  }

  const token = await signJwt(
    { userId: user.Id, name: user.UserName, role: user.UserRole },
    c.env.JWT_SECRET,
    c.env.JWT_ISSUER
  );

  return c.json({ token }, 200);
});

export default authRoutes;
