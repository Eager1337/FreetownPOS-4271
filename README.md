# FreetownPOS

Point of sale and stock control for a small provisions shop in Freetown.
COMP 318 Major Project. Prices are in whole Leones (Le).

## What it does
- **Sales**: tap products, take cash or mobile money, work out change, print a receipt. Prices are read on the server, so the till cannot be edited from the browser.
- **Stock**: stock on hand is the sum of stock movements. Stock-outs are blocked at the point of sale. Stock is received or adjusted with a reason, and every movement records who did it.
- **Cash-up**: the cashier counts the drawer at close. The app compares the count with expected cash from sales and records any difference with a note. One cash-up per day.
- **Products, staff and reports** (admin only): price list with margins, staff accounts, and sales and stock value summaries.

## Stack
Bun, Vite, React, Tailwind, Hono, oRPC, Drizzle ORM, libSQL (Turso).

## Run it
```
bun install
# put DATABASE_URL and DATABASE_AUTH_TOKEN in .env at the repo root
bun run db:push      # create tables
bun run db:seed      # demo users and products
bun run dev          # http://localhost:4200
```

Demo accounts: `admin` / `admin123` (owner), `mariama` / `cashier123` (cashier).

## Layout
- `packages/web/src/api/` server: `database/schema.ts` (tables), `routes/` (one file per feature), `middleware/auth.ts`
- `packages/web/src/web/` client: `pages/`, `queries/` (TanStack Query hooks), `components/`
- `design.md` visual design notes

## Checks
```
bun run lint
bun run typecheck
```
