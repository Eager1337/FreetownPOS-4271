import { z } from "zod";
import { eq, desc, inArray, sql } from "drizzle-orm";
import { ORPCError } from "@orpc/server";
import { authed } from "../middleware/auth";
import { db } from "../database";
import * as schema from "../database/schema";
import { newId, dayKey } from "../util/ids";
import { stockLevels } from "./stock";

export const sales = {
  /**
   * Completes a sale. Prices are read from the server, never trusted from the client.
   * Checks stock, then writes the sale, its lines and the stock movements in one transaction.
   */
  create: authed
    .input(
      z.object({
        items: z
          .array(z.object({ productId: z.string(), qty: z.number().int().positive() }))
          .min(1, "Add at least one item"),
        paymentMethod: z.enum(["cash", "mobile_money"]),
        amountTendered: z.number().int().min(0),
      }),
    )
    .handler(async ({ input, context }) => {
      const ids = [...new Set(input.items.map((i) => i.productId))];
      const products = await db.select().from(schema.products).where(inArray(schema.products.id, ids));
      const byId = new Map(products.map((p) => [p.id, p]));
      const levels = await stockLevels();

      const lines = input.items.map((i) => {
        const p = byId.get(i.productId);
        if (!p || !p.active) throw new ORPCError("NOT_FOUND", { message: "A product is no longer available" });
        if ((levels[p.id] ?? 0) < i.qty) {
          throw new ORPCError("BAD_REQUEST", { message: `Only ${levels[p.id] ?? 0} of ${p.name} in stock` });
        }
        return { product: p, qty: i.qty, lineTotal: p.sellPrice * i.qty };
      });

      const total = lines.reduce((sum, l) => sum + l.lineTotal, 0);
      if (input.paymentMethod === "cash" && input.amountTendered < total) {
        throw new ORPCError("BAD_REQUEST", { message: "Cash tendered is less than the total" });
      }
      const change = input.paymentMethod === "cash" ? input.amountTendered - total : 0;
      const now = Date.now();
      const saleId = newId();
      const receiptNo = `FT-${dayKey(now).replace(/-/g, "")}-${now.toString(36).toUpperCase().slice(-5)}`;

      await db.transaction(async (tx) => {
        await tx.insert(schema.sales).values({
          id: saleId,
          receiptNo,
          userId: context.user.id,
          paymentMethod: input.paymentMethod,
          total,
          amountTendered: input.paymentMethod === "cash" ? input.amountTendered : total,
          change,
          createdAt: now,
        });
        await tx.insert(schema.saleItems).values(
          lines.map((l) => ({
            id: newId(),
            saleId,
            productId: l.product.id,
            productName: l.product.name,
            qty: l.qty,
            unitPrice: l.product.sellPrice,
            lineTotal: l.lineTotal,
          })),
        );
        await tx.insert(schema.stockMovements).values(
          lines.map((l) => ({
            id: newId(),
            productId: l.product.id,
            type: "sale" as const,
            qty: -l.qty,
            reason: `Sale ${receiptNo}`,
            saleId,
            userId: context.user.id,
            createdAt: now,
          })),
        );
      });

      return { id: saleId, receiptNo, total, change, paymentMethod: input.paymentMethod };
    }),

  /** Receipt with its lines. */
  get: authed.input(z.object({ id: z.string() })).handler(async ({ input }) => {
    const [sale] = await db.select().from(schema.sales).where(eq(schema.sales.id, input.id));
    if (!sale) throw new ORPCError("NOT_FOUND", { message: "Sale not found" });
    const items = await db.select().from(schema.saleItems).where(eq(schema.saleItems.saleId, input.id));
    return { ...sale, items };
  }),

  recent: authed.input(z.object({ limit: z.number().int().min(1).max(100).default(30) })).handler(async ({ input }) => {
    return db
      .select({
        id: schema.sales.id,
        receiptNo: schema.sales.receiptNo,
        paymentMethod: schema.sales.paymentMethod,
        total: schema.sales.total,
        createdAt: schema.sales.createdAt,
        cashierName: schema.users.fullName,
        itemCount: sql<number>`(select count(*) from ${schema.saleItems} where ${schema.saleItems.saleId} = ${schema.sales.id})`,
      })
      .from(schema.sales)
      .innerJoin(schema.users, eq(schema.sales.userId, schema.users.id))
      .orderBy(desc(schema.sales.createdAt))
      .limit(input.limit);
  }),
};
