# FreetownPOS — Design

A point-of-sale and stock-control web app for a small provisions shop in Freetown, Sierra Leone. Runs in a browser on the shop counter computer. Visual direction: warm, market-stall honesty — paper ledger tones, deep green for trust, ochre for money and alerts. Job: let a cashier ring up a sale in a few taps, and let the owner see stock, cash and discrepancies without a paper ledger.

## Brand & Colors

CSS variables in `packages/web/src/web/styles.css`. Web only (desktop loads the same UI).

| Token | Hex | Use |
|-------|-----|-----|
| primary | #0F3D2E | Primary buttons, sidebar, headings accents |
| primary-foreground | #F6F1E7 | Text on primary |
| background | #F6F1E7 | Page background (ledger paper) |
| card | #FFFDF8 | Cards, tables, cart panel |
| foreground | #1B1B17 | Body text |
| muted-foreground | #6B6657 | Labels, helper text |
| border | #E2D9C6 | Hairlines, table rules |
| accent | #D9891C | Money totals, low-stock highlights, focus accents |
| success | #2F7D4F | Cash-up matches, positive stock |
| destructive | #B42318 | Voids, discrepancies, errors |

Rule: green is structure, ochre is money and attention. Never use ochre for body text on paper (contrast).

## Typography

- Display: **Fraunces** (headings, totals, page titles), weight 600–700.
- Body: **Work Sans** (UI, tables, forms), weight 400/500/600.
- Load both from Google Fonts in `index.html`.
- Sizes: page title 28px; section title 18px; body 15px; table 14px; labels 12px uppercase with 0.06em tracking.
- Line height 1.5 body, 1.15 headings. Numbers use `font-variant-numeric: tabular-nums`.
- Money format: `Le 12,500` (Leone, no decimals; the shop trades in whole Leones).

## Layout

- Desktop-first (counter PC, 1280px+), usable down to 900px.
- Left sidebar 232px, primary green, nav items with icons, current user and role at the bottom.
- Main area: page header (title left, primary action right), then content.
- Sales screen is asymmetric: product grid takes ~60%, cart panel ~40% pinned right with the total in large Fraunces.
- Spacing scale: 4, 8, 12, 16, 24, 32. Card padding 20px. Radius 10px cards, 8px controls.

## Components

- Buttons: primary (green), secondary (outline on paper), destructive (text red, confirm step).
- Inputs: 40px height, 1px border, focus ring in primary at 30% opacity.
- Tables: sticky header on paper-dark background, row hover, right-aligned numbers.
- Badges: "Low stock" (ochre), "Out" (destructive), "OK" (success).
- Product tile: name, price, stock count, tap to add to cart. Out-of-stock tiles disabled.
- Empty states: one sentence and one action, no illustrations.

## Motion

- One staggered fade-up on the sales screen load (60ms steps).
- Cart line add: 120ms highlight flash. No other decorative motion.

## Pages

1. **Login** — username and password. Centered card on paper background.
2. **Sales (POS)** — product grid with search and category filter; cart; payment (Cash or Mobile Money); change calculation; complete sale prints a receipt view.
3. **Products** — list with search; add/edit product (name, SKU, category, cost, price, reorder level); Admin only.
4. **Stock** — current stock per product; receive stock; manual adjustment with reason; movement history; low-stock list.
5. **Cash-up** — today's expected cash (cash sales minus nothing else for the day) vs counted cash; discrepancy shown in destructive or success.
6. **Reports** — sales by day (last 14 days), top products, stock value, cash-up discrepancies. Admin only.

## Anti-patterns

No purple gradients, no generic card grids with identical tiles everywhere, no Inter/Roboto/Space Grotesk, no emoji icons. Icons from lucide-react only.
