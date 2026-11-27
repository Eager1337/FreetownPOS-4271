# 10 features round
Features: customers+credit, suppliers, purchase orders, discounts, receipts, expenses, P&L, audit log, stocktake, settings.
Decisions:
- customer balance = sum(customer_ledger.amount); charge +, payment -. creditLimit 0 = no credit allowed; only admin sets limit.
- sales.subtotal (gross), sales.discount (all discounts), total = subtotal - discount. sale_items.discount, cost_price snapshot.
- cashier max discount % in settings (default 10). Admin unlimited.
- cash-up expected = cash sales + cash credit payments - till expenses.
- stocktake: one open at a time, post sets stock to counted via adjust movements.
- money label configurable via settings (setCurrencyLabel in money.ts).
Progress:
- [x] schema + db:push
- [x] api routes (typecheck OK)
- [x] web queries/pages/nav
- [x] verify (typecheck, lint, vite build, API rules test, Playwright UI flow, screenshots both themes, DB reset)

# Offline Windows demo
- [x] SQLite launcher bound to loopback, no cloud DB token
- [x] Sample products, barcodes, opening inventory and restock export
- [x] Verify isolated SQLite browser workflows and persistence; package ZIP

# COMP318 expansion
- Approved: demo catalog/photos, staff safeguards, customer editing, supplier archive/restore, expense filters and CSV, P&L CSV, Restock Center.
- Keep local data offline and use additive schema for normalized product photos.
- [x] API and UI
- [x] Offline and access verification (fresh install, restart, prior database upgrade, owner/cashier rules, network-blocked browser)
- [x] Additive schema applied to preview; final Windows packaging

## Submission release (approved)
- Ship public introduction, business identity settings, opt-in offline-only practice dataset, licensed product photos, Windows/XAMPP guide and a Vercel/Turso target.
- Evidence: fresh isolated Linux run, actual app screenshots, print Major Project and separate 7–10-page charter, 15-slide editable deck with speaker script.
- Do not claim interviews or proposal approval absent records. Git origin configured; authentication failed before implementation. Vercel requires connection and independent persistent DB secrets.
