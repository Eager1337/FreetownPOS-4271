# FreetownPOS

Point of sale and stock control for a small provisions shop in Freetown, Sierra Leone.
COMP318 Major Project. Prices are stored as whole Leones and displayed using the shop's configured currency label.

## Purpose
FreetownPOS is designed to reduce common problems in small-shop operations: handwritten sales records, uncertain stock levels, difficult end-of-day cash reconciliation, customer-credit tracking, and limited visibility of profit and expenses.

The public landing page at `/` explains the problem, solution, workflow and offline/hosted usage before a user opens the POS.

## Core functions
- Sales with cash, mobile money and customer credit.
- Receipts, reprint and configurable receipt identity.
- Customer balances and admin-controlled credit limits.
- Stock movements, receiving, adjustments, reorder centre and purchase orders.
- Stocktake with variance records.
- Suppliers with archive/restore and order history.
- Expenses and daily/monthly profit and loss.
- Staff accounts, role restrictions and safeguards.
- Audit log and configurable business settings.
- Product catalogue with photo upload support and bundled fictional sample illustrations.

## Practice dataset
The **Settings → Practice shop** tool is intentionally available only in the local offline installation. It creates a clearly fictional training dataset containing:
- 10 suppliers with contact/branch-style information.
- 25 customers.
- 20 expenses with category, payment source and notes.
- 7 posted stocktakes.
- 18 inactive demo cashier accounts plus the owner = 19 total accounts.
- 1 open purchase order.
- The bundled 48-product sample catalogue and opening stock.

Practice records are not real customers, suppliers or staff and must not be presented as business records.

## Run offline on Windows
See [WINDOWS-SETUP.md](WINDOWS-SETUP.md). Run `bun install --frozen-lockfile` and `bun run offline:setup` once, then `bun run offline`. No Turso credentials are needed. The local database is stored in `local-data/`.

## Optional XAMPP/Apache front end
XAMPP is **optional** and does not replace Bun. Bun remains the application/API server and SQLite remains the local database. Apache can be used as a local reverse-proxy/front door when a Windows presentation environment already uses XAMPP. See [XAMPP-OPTIONAL.md](XAMPP-OPTIONAL.md).

## Hosted target
The intended hosted target is Vercel for the web front end with a separate persistent libSQL/Turso database. The offline SQLite database is never used as the hosted database and the two environments do not automatically synchronise. A production Vercel deployment requires the Vercel project to be connected and the persistent database environment variables to be configured.

## Run with Turso
```
bun install
# put DATABASE_URL and DATABASE_AUTH_TOKEN in .env at the repo root
bun run db:push
bun run dev
```

## Checks
```
bun run lint
bun run typecheck
bun run build:web
```

## Submission evidence
The repository includes setup notes, design notes and the implementation used for the COMP318 project. Assessment evidence should use actual screenshots and test results from the student's installed build. Interview notes, approval records and official university forms must be supplied from genuine project records; they must never be fabricated.
