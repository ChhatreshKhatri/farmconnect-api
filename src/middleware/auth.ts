import { createMiddleware } from "hono/factory";
import { verifyJwt } from "../lib/auth";
import type { AppEnv, UserRole } from "../types";

export const requireAuth = createMiddleware<AppEnv>(async (c, next) => {
  const header = c.req.header("Authorization");
  if (!header || !header.startsWith("Bearer ")) {
    return c.json({ message: "Unauthorized" }, 401);
  }
  const token = header.slice(7).trim();
  const claims = await verifyJwt(token, c.env.JWT_SECRET, c.env.JWT_ISSUER);
  if (!claims) {
    return c.json({ message: "Invalid or expired token" }, 401);
  }
  c.set("user", claims);
  await next();
});

export function requireRoles(...roles: UserRole[]) {
  return createMiddleware<AppEnv>(async (c, next) => {
    const user = c.get("user");
    if (!user || !roles.includes(user.role)) {
      return c.json({ message: "Forbidden" }, 403);
    }
    await next();
  });
}
