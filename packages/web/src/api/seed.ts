// Demo seed for FreetownPOS. Run: bun run db:seed (from packages/web).
// Safe to re-run: it only inserts when the tables are empty.
import { count, eq } from "drizzle-orm";
import { db } from "./database";
import * as schema from "./database/schema";
import { newId } from "./util/ids";
import { hashPassword } from "./util/password";

const [{ n: userCount }] = await db.select({ n: count() }).from(schema.users);
if (userCount > 0) {
  console.log("Seed skipped: users already exist");
  process.exit(0);
}

const now = Date.now();
await db.insert(schema.users).values([
  {
    id: newId(),
    username: "admin",
    fullName: "Owner (Admin)",
    role: "admin",
    passwordHash: await hashPassword("admin123"),
    active: true,
    createdAt: now,
  },
  {
    id: newId(),
    username: "mariama",
    fullName: "Mariama Kamara",
    role: "cashier",
    passwordHash: await hashPassword("cashier123"),
    active: true,
    createdAt: now,
  },
]);

const items: [string, string, string, number, number, number, number][] = [
  ["PRV-001", "Local rice 1kg", "Grains", 6000, 7500, 10, 60],
  ["PRV-002", "Sugar 1kg", "Grains", 8000, 9500, 8, 40],
  ["PRV-003", "Palm oil 1L", "Oils", 9000, 11000, 6, 30],
  ["PRV-004", "Groundnut oil 1L", "Oils", 14000, 16500, 5, 12],
  ["PRV-005", "Iodised salt 500g", "Condiments", 1500, 2000, 10, 50],
  ["PRV-006", "Maggi cubes (pack of 10)", "Condiments", 2500, 3500, 8, 25],
  ["PRV-007", "Tomato paste 70g", "Condiments", 1800, 2500, 12, 4],
  ["PRV-008", "Peak evaporated milk 170g", "Dairy", 3000, 4000, 6, 18],
  ["PRV-009", "Bread loaf (medium)", "Bakery", 4000, 5000, 5, 8],
  ["PRV-010", "Sardines tin 125g", "Tinned", 5000, 6500, 6, 0],
  ["PRV-011", "Bottled water 1.5L", "Drinks", 2000, 3000, 12, 36],
  ["PRV-012", "Coca-Cola 50cl", "Drinks", 4000, 5500, 10, 24],
  ["PRV-013", "Omo washing powder 500g", "Household", 6500, 8000, 6, 10],
  ["PRV-014", "Lifebuoy soap bar", "Household", 2500, 3500, 8, 2],
];

for (const [sku, name, category, costPrice, sellPrice, reorderLevel, opening] of items) {
  const id = newId();
  await db.insert(schema.products).values({ id, sku, name, category, costPrice, sellPrice, reorderLevel, active: true, createdAt: now });
  if (opening > 0) {
    const [admin] = await db.select().from(schema.users).where(eq(schema.users.username, "admin"));
    await db.insert(schema.stockMovements).values({
      id: newId(),
      productId: id,
      type: "receive",
      qty: opening,
      reason: "Opening stock",
      userId: admin.id,
      createdAt: now,
    });
  }
}
console.log(`Seeded 2 users and ${items.length} products`);
