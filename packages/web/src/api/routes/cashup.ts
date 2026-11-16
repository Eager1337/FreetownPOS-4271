import { z } from "zod";
import { eq, sql } from "drizzle-orm";
import { ORPCError } from "@orpc/server";
import { authed } from "../middleware/auth";
import { db } from "../database";
import * as schema from "../database/schema";
import { newId, dayKey, dayRange } from "../util/ids";

/** Cash and mobile-money totals for one shop day. */
async function dayTotals(day: string) {
  const { start, end } = dayRange(day);
  const rows = await db
    .select({
      paymentMethod: schema.sales.paymentMethod,
      total: sql<number>`coalesce(sum(${schema.sales.total}), 0)`,
      count: sql<number>`count(*)`,
    })
    .from(schema.sales)
    .where(sql`${schema.sales.createdAt} >= ${start} and ${schema.sales.createdAt} < ${end}`)
    .groupBy(schema.sales.paymentMethod);
  const cash = Number(rows.find((r) => r.paymentMethod === "cash")?.total ?? 0);
  const mobile = Number(rows.find((r) => r.paymentMethod === "mobile_money")?.total ?? 0);
  const salesCount = rows.reduce((n, r) => n + Number(r.count), 0);
  return { cash, mobile, salesCount };
}

export const cashup = {
  /** Today's expected cash and whether it has already been counted. */
  today: authed.handler(async () => {
    const day = dayKey(Date.now());
    const totals = await dayTotals(day);
    const [existing] = await db.select().from(schema.cashUps).where(eq(schema.cashUps.day, day));
    return { day, ...totals, expectedCash: totals.cash, existing: existing ?? null };
  }),

  /** Records the counted cash for today. One cash-up per day. */
  submit: authed
    .input(z.object({ countedCash: z.number().int().min(0), note: z.string().optional() }))
    .handler(async ({ input, context }) => {
      const day = dayKey(Date.now());
      const [existing] = await db.select().from(schema.cashUps).where(eq(schema.cashUps.day, day));
      if (existing) throw new ORPCError("CONFLICT", { message: "Today has already been counted" });
      const { cash } = await dayTotals(day);
      const [row] = await db
        .insert(schema.cashUps)
        .values({
          id: newId(),
          day,
          expectedCash: cash,
          countedCash: input.countedCash,
          discrepancy: input.countedCash - cash,
          note: input.note?.trim() || null,
          userId: context.user.id,
          createdAt: Date.now(),
        })
        .returning();
      return row;
    }),

  history: authed.handler(async () => {
    return db
      .select({
        id: schema.cashUps.id,
        day: schema.cashUps.day,
        expectedCash: schema.cashUps.expectedCash,
        countedCash: schema.cashUps.countedCash,
        discrepancy: schema.cashUps.discrepancy,
        note: schema.cashUps.note,
        counterName: schema.users.fullName,
      })
      .from(schema.cashUps)
      .innerJoin(schema.users, eq(schema.cashUps.userId, schema.users.id))
      .orderBy(sql`${schema.cashUps.day} desc`)
      .limit(31);
  }),
};
