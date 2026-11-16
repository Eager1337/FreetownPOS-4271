import * as React from "react";
import { Minus, Plus, Trash2, Search, CheckCircle2 } from "lucide-react";
import { useProducts } from "../queries/products";
import { useCreateSale } from "../queries/sales";
import { PageHeader, Card, CardTitle, Button, Field, inputClass, ErrorText, Badge, stockTone, Empty } from "../components/ui/kit";
import { le } from "../lib/money";
import { cn } from "@/lib/utils";

type Product = { id: string; name: string; sku: string; category: string; sellPrice: number; stock: number; reorderLevel: number };
type Receipt = { receiptNo: string; total: number; change: number; paymentMethod: "cash" | "mobile_money"; lines: { name: string; qty: number; lineTotal: number }[]; tendered: number };

export default function SalesPage() {
  const products = useProducts();
  const createSale = useCreateSale();
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("All");
  const [cart, setCart] = React.useState<Record<string, number>>({});
  const [method, setMethod] = React.useState<"cash" | "mobile_money">("cash");
  const [tendered, setTendered] = React.useState("");
  const [receipt, setReceipt] = React.useState<Receipt | null>(null);
  const [flash, setFlash] = React.useState<string | null>(null);

  const list: Product[] = (products.data as Product[] | undefined) ?? [];
  const categories = ["All", ...Array.from(new Set(list.map((p) => p.category))).sort()];
  const visible = list.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      (!query || p.name.toLowerCase().includes(query.toLowerCase()) || p.sku.toLowerCase().includes(query.toLowerCase())),
  );

  const lines = Object.entries(cart)
    .map(([id, qty]) => ({ product: list.find((p) => p.id === id), qty }))
    .filter((l): l is { product: Product; qty: number } => !!l.product && l.qty > 0);
  const total = lines.reduce((s, l) => s + l.product.sellPrice * l.qty, 0);
  const tenderedNum = Number(tendered.replace(/,/g, "")) || 0;
  const change = method === "cash" ? tenderedNum - total : 0;
  const canPay = lines.length > 0 && (method === "mobile_money" || tenderedNum >= total);

  function add(p: Product) {
    const current = cart[p.id] ?? 0;
    if (current + 1 > p.stock) return;
    setCart({ ...cart, [p.id]: current + 1 });
    setFlash(p.id);
    setTimeout(() => setFlash((f) => (f === p.id ? null : f)), 300);
  }
  function setQty(id: string, qty: number) {
    const p = list.find((x) => x.id === id);
    const next = { ...cart };
    if (qty <= 0 || !p) delete next[id];
    else next[id] = Math.min(qty, p.stock);
    setCart(next);
  }

  function pay() {
    const snapshot = lines.map((l) => ({ name: l.product.name, qty: l.qty, lineTotal: l.product.sellPrice * l.qty }));
    createSale.mutate(
      {
        items: lines.map((l) => ({ productId: l.product.id, qty: l.qty })),
        paymentMethod: method,
        amountTendered: method === "cash" ? tenderedNum : total,
      },
      {
        onSuccess: (res) => {
          setReceipt({ receiptNo: res.receiptNo, total: res.total, change: res.change, paymentMethod: method, lines: snapshot, tendered: method === "cash" ? tenderedNum : total });
          setCart({});
          setTendered("");
        },
      },
    );
  }

  if (receipt) {
    return (
      <>
        <PageHeader title="Sale complete" subtitle="Hand over the receipt and the change." />
        <div className="grid max-w-[520px] gap-6">
          <Card>
            <div className="flex items-center gap-3 text-success">
              <CheckCircle2 className="size-6" />
              <p className="font-semibold">Receipt {receipt.receiptNo}</p>
            </div>
            <ul className="mt-5 divide-y divide-border text-sm">
              {receipt.lines.map((l) => (
                <li key={l.name} className="flex justify-between py-2">
                  <span>
                    {l.qty} × {l.name}
                  </span>
                  <span className="tabular-nums">{le(l.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex justify-between border-t border-border pt-3 font-display text-xl font-bold">
              <span>Total</span>
              <span className="text-[#8a5410] tabular-nums">{le(receipt.total)}</span>
            </div>
            <div className="mt-2 flex justify-between text-sm text-muted-foreground">
              <span>{receipt.paymentMethod === "cash" ? `Cash tendered ${le(receipt.tendered)}` : "Paid by mobile money"}</span>
              {receipt.paymentMethod === "cash" && <span className="font-semibold text-foreground">Change {le(receipt.change)}</span>}
            </div>
          </Card>
          <Button size="lg" onClick={() => setReceipt(null)}>
            New sale
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Sales" subtitle="Tap products to add them. Prices come from the product list." />
      <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)] gap-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                aria-label="Search products" className={cn(inputClass, "pl-9")}
                placeholder="Search name or SKU"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={cn(
                  "rounded-full border px-3 py-1 text-[13px] font-medium",
                  category === c ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-secondary",
                )}
              >
                {c}
              </button>
            ))}
          </div>
          {products.isLoading && <p className="text-sm text-muted-foreground">Loading products…</p>}
          <ErrorText error={products.error} />
          <div className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-3">
            {visible.map((p) => {
              const inCart = cart[p.id] ?? 0;
              const out = p.stock <= 0;
              return (
                <button
                  aria-label={`Add ${p.name}`}
                  key={p.id}
                  disabled={out || inCart >= p.stock}
                  onClick={() => add(p)}
                  className={cn(
                    "flex min-h-[124px] flex-col justify-between rounded-[10px] border border-border bg-card p-4 text-left transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-50",
                    flash === p.id && "bg-[#d9891c24]",
                  )}
                >
                  <div>
                    <p className="text-[15px] font-semibold leading-snug">{p.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{p.category}</p>
                  </div>
                  <div className="mt-3 flex items-end justify-between gap-2">
                    <p className="font-display text-lg font-bold text-primary tabular-nums">{le(p.sellPrice)}</p>
                    <div className="flex flex-col items-end gap-1">
                      <Badge tone={stockTone(p.stock, p.reorderLevel)}>{out ? "Out" : `${p.stock} left`}</Badge>
                      {inCart > 0 && <span className="text-[11px] font-semibold text-[#8a5410]">{inCart} in cart</span>}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          {!products.isLoading && visible.length === 0 && <Empty text="No products match this search." />}
        </div>

        <Card className="sticky top-8 flex h-fit flex-col gap-5 p-6">
          <CardTitle>Current sale</CardTitle>
          {lines.length === 0 ? (
            <Empty text="The cart is empty. Tap a product to start." />
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {lines.map((l) => (
                <li key={l.product.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{l.product.name}</p>
                    <p className="text-xs text-muted-foreground tabular-nums">{le(l.product.sellPrice)} each</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button className="grid size-8 place-items-center rounded-md border border-border hover:bg-secondary" onClick={() => setQty(l.product.id, l.qty - 1)} aria-label="Remove one">
                      <Minus className="size-3.5" />
                    </button>
                    <span className="w-7 text-center text-sm font-semibold tabular-nums">{l.qty}</span>
                    <button
                      className="grid size-8 place-items-center rounded-md border border-border hover:bg-secondary disabled:opacity-40"
                      disabled={l.qty >= l.product.stock}
                      onClick={() => setQty(l.product.id, l.qty + 1)}
                      aria-label="Add one"
                    >
                      <Plus className="size-3.5" />
                    </button>
                    <button className="ml-1 grid size-8 place-items-center rounded-md text-destructive hover:bg-destructive/10" onClick={() => setQty(l.product.id, 0)} aria-label="Remove line">
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                  <p className="w-20 text-right text-sm font-semibold tabular-nums">{le(l.product.sellPrice * l.qty)}</p>
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-baseline justify-between border-t border-border pt-4">
            <span className="text-sm font-semibold uppercase tracking-[0.06em] text-muted-foreground">Total</span>
            <span className="font-display text-[34px] font-bold leading-none text-[#8a5410] tabular-nums">{le(total)}</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(["cash", "mobile_money"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMethod(m)}
                className={cn(
                  "h-10 rounded-lg border text-sm font-semibold",
                  method === m ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-secondary",
                )}
              >
                {m === "cash" ? "Cash" : "Mobile money"}
              </button>
            ))}
          </div>

          {method === "cash" && (
            <div className="flex flex-col gap-3">
              <Field label="Cash received (Le)">
                <input
                  className={cn(inputClass, "text-right text-lg font-semibold tabular-nums")}
                  aria-label="Cash received in Le" inputMode="numeric"
                  placeholder="0"
                  value={tendered}
                  onChange={(e) => setTendered(e.target.value.replace(/[^\d,]/g, ""))}
                />
              </Field>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" disabled={total === 0} onClick={() => setTendered(String(total))}>
                  Exact
                </Button>
                {[5000, 10000, 20000].map((n) => (
                  <Button key={n} size="sm" variant="outline" onClick={() => setTendered(String((Number(tendered.replace(/,/g, "")) || 0) + n))}>
                    +{le(n)}
                  </Button>
                ))}
              </div>
              {tenderedNum > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{change >= 0 ? "Change" : "Still owed"}</span>
                  <span className={cn("font-semibold tabular-nums", change < 0 && "text-destructive")}>{le(Math.abs(change))}</span>
                </div>
              )}
            </div>
          )}

          <ErrorText error={createSale.error} />
          <Button size="lg" variant="accent" disabled={!canPay || createSale.isPending} onClick={pay}>
            {createSale.isPending ? "Saving…" : `Complete sale · ${le(total)}`}
          </Button>
          {lines.length > 0 && (
            <button className="text-xs font-medium text-muted-foreground underline-offset-4 hover:underline" onClick={() => setCart({})}>
              Clear cart
            </button>
          )}
        </Card>
      </div>
    </>
  );
}
