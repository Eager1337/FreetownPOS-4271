import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";

/**
 * FreetownPOS data model.
 * Money is stored as whole Leones (integer). Timestamps are unix milliseconds.
 * Stock on hand is never stored directly: it is the sum of stock_movements.qty.
 */

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  username: text("username").notNull().unique(),
  fullName: text("full_name").notNull(),
  role: text("role", { enum: ["admin", "cashier"] }).notNull(),
  passwordHash: text("password_hash").notNull(),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at").notNull(),
});

export const sessions = sqliteTable(
  "sessions",
  {
    token: text("token").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const products = sqliteTable("products", {
  id: text("id").primaryKey(),
  sku: text("sku").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  costPrice: integer("cost_price").notNull(),
  sellPrice: integer("sell_price").notNull(),
  reorderLevel: integer("reorder_level").notNull().default(5),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at").notNull(),
});

export const stockMovements = sqliteTable(
  "stock_movements",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id),
    type: text("type", { enum: ["receive", "sale", "adjust"] }).notNull(),
    qty: integer("qty").notNull(), // signed: +in, -out
    reason: text("reason"),
    saleId: text("sale_id"),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("movements_product_idx").on(t.productId)],
);

export const sales = sqliteTable("sales", {
  id: text("id").primaryKey(),
  receiptNo: text("receipt_no").notNull().unique(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  paymentMethod: text("payment_method", { enum: ["cash", "mobile_money"] }).notNull(),
  total: integer("total").notNull(),
  amountTendered: integer("amount_tendered").notNull(),
  change: integer("change").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const saleItems = sqliteTable(
  "sale_items",
  {
    id: text("id").primaryKey(),
    saleId: text("sale_id")
      .notNull()
      .references(() => sales.id),
    productId: text("product_id")
      .notNull()
      .references(() => products.id),
    productName: text("product_name").notNull(), // snapshot at time of sale
    qty: integer("qty").notNull(),
    unitPrice: integer("unit_price").notNull(),
    lineTotal: integer("line_total").notNull(),
  },
  (t) => [index("sale_items_sale_idx").on(t.saleId)],
);

export const cashUps = sqliteTable("cash_ups", {
  id: text("id").primaryKey(),
  day: text("day").notNull().unique(), // YYYY-MM-DD (Freetown is UTC+0 all year)
  expectedCash: integer("expected_cash").notNull(),
  countedCash: integer("counted_cash").notNull(),
  discrepancy: integer("discrepancy").notNull(), // counted - expected
  note: text("note"),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  createdAt: integer("created_at").notNull(),
});

