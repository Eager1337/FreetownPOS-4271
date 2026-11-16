import { hashPassword, verifyPassword } from "../util/password";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { ORPCError } from "@orpc/server";
import { base } from "../__core/app";
import { db } from "../database";
import * as schema from "../database/schema";
import { adminOnly, userFromHeaders } from "../middleware/auth";
import { newId } from "../util/ids";

const publicUser = (u: typeof schema.users.$inferSelect) => ({
  id: u.id,
  username: u.username,
  fullName: u.fullName,
  role: u.role,
  active: u.active,
});

export const auth = {
  login: base
    .input(z.object({ username: z.string().min(1), password: z.string().min(1) }))
    .handler(async ({ input }) => {
      const [user] = await db
        .select()
        .from(schema.users)
        .where(eq(schema.users.username, input.username.trim().toLowerCase()));
      const ok = user && user.active && (await verifyPassword(input.password, user.passwordHash));
      if (!user || !ok) throw new ORPCError("UNAUTHORIZED", { message: "Wrong username or password" });
      const token = randomBytes(32).toString("hex");
      await db.insert(schema.sessions).values({ token, userId: user.id, createdAt: Date.now() });
      return { token, user: publicUser(user) };
    }),

  logout: base.handler(async ({ context }) => {
    const header = context.headers.get("authorization") ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
    if (token) await db.delete(schema.sessions).where(eq(schema.sessions.token, token));
    return { ok: true };
  }),

  me: base.handler(async ({ context }) => {
    const user = await userFromHeaders(context.headers);
    return user ? publicUser(user) : null;
  }),

  listUsers: adminOnly.handler(async () => {
    const rows = await db.select().from(schema.users);
    return rows.map(publicUser);
  }),

  createUser: adminOnly
    .input(
      z.object({
        username: z.string().min(3).max(32),
        fullName: z.string().min(2),
        role: z.enum(["admin", "cashier"]),
        password: z.string().min(6),
      }),
    )
    .handler(async ({ input }) => {
      const username = input.username.trim().toLowerCase();
      const [existing] = await db.select().from(schema.users).where(eq(schema.users.username, username));
      if (existing) throw new ORPCError("CONFLICT", { message: "Username already exists" });
      const [row] = await db
        .insert(schema.users)
        .values({
          id: newId(),
          username,
          fullName: input.fullName.trim(),
          role: input.role,
          passwordHash: await hashPassword(input.password),
          active: true,
          createdAt: Date.now(),
        })
        .returning();
      return publicUser(row);
    }),

  setUserActive: adminOnly
    .input(z.object({ id: z.string(), active: z.boolean() }))
    .handler(async ({ input, context }) => {
      if (input.id === context.user.id) {
        throw new ORPCError("BAD_REQUEST", { message: "You cannot deactivate your own account" });
      }
      await db.update(schema.users).set({ active: input.active }).where(eq(schema.users.id, input.id));
      if (!input.active) await db.delete(schema.sessions).where(eq(schema.sessions.userId, input.id));
      return { ok: true };
    }),
};
