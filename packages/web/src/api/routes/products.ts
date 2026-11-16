import { z } from "zod";
import { eq, asc } from "drizzle-orm";
import { ORPCError } from "@orpc/server";
import { authed, adminOnly } from "../middleware/auth";
import { db } from "../database";
import * as schema from "../database/schema";
import { newId } from "../util/ids";
import { stockLevels } from "./stock";

const productInput = z.object({
  sku: z.string().min(1).max(40),
  name: z.string().min(1),
  category: z.string().min(1),
  costPrice: z.number().int().min(0),
  sellPrice: z.number().int().min(0),
  reorderLevel: z.number().int().min(0),
});

export const products = {
  /** All active products with current stock on hand. */
  list: authed.handler(async () => {
    const rows = await db
      .select()
      .from(schema.products)
      .where(eq(schema.products.active, true))
      .orderBy(asc(schema.products.name));
    const stock = await stockLevels();
    return rows.map((p) => ({ ...p, stock: stock[p.id] ?? 0 }));
  }),

  create: adminOnly.input(productInput).handler(async ({ input }) => {
    const [dup] = await db.select().from(schema.products).where(eq(schema.products.sku, input.sku));
    if (dup) throw new ORPCError("CONFLICT", { message: "SKU already exists" });
    const [row] = await db
      .insert(schema.products)
      .values({ ...input, id: newId(), active: true, createdAt: Date.now() })
      .returning();
    return row;
  }),

  update: adminOnly
    .input(productInput.partial().extend({ id: z.string() }))
    .handler(async ({ input }) => {
      const { id, ...patch } = input;
      const [row] = await db
        .update(schema.products)
        .set(patch)
        .where(eq(schema.products.id, id))
        .returning();
      if (!row) throw new ORPCError("NOT_FOUND", { message: "Product not found" });
      return row;
    }),

  deactivate: adminOnly.input(z.object({ id: z.string() })).handler(async ({ input }) => {
    await db.update(schema.products).set({ active: false }).where(eq(schema.products.id, input.id));
    return { ok: true };
  }),
};
