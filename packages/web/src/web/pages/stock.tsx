import * as React from "react";
import { useProducts } from "../queries/products";
import { useMovements, useStockChange } from "../queries/stock";
import { PageHeader, Card, CardTitle, Button, Field, inputClass, ErrorText, Badge, stockTone } from "../components/ui/kit";
import { dateTime } from "../lib/money";
import { cn } from "@/lib/utils";

type Product = { id: string; name: string; category: string; stock: number; reorderLevel: number };
const typeLabel: Record<string, string> = { receive: "Received", sale: "Sold", adjust: "Adjusted" };

export default function StockPage() {
  const products = useProducts();
  const list = (products.data as Product[] | undefined) ?? [];
  const { receive, adjust } = useStockChange();
  const [mode, setMode] = React.useState<"receive" | "adjust">("receive");
  const [productId, setProductId] = React.useState("");
  const [qty, setQty] = React.useState("");
  const [reason, setReason] = React.useState("");
  const [filter, setFilter] = React.useState("");
  const movements = useMovements(filter || undefined);

  const low = list.filter((p) => p.stock <= p.reorderLevel).sort((a, b) => a.stock - b.stock);
  const selected = list.find((p) => p.id === productId);
  const busy = receive.isPending || adjust.isPending;
  const error = receive.error ?? adjust.error;
  const qtyNum = Number(qty) || 0;
  const signed = qtyNum; // receive: positive; correction: user types the signed change
  const valid = !!productId && (mode === "receive" ? qtyNum > 0 : qtyNum !== 0 && reason.trim().length >= 3);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const done = () => {
      setQty("");
      setReason("");
    };
    if (mode === "receive") receive.mutate({ productId, qty: signed, reason: reason.trim() || undefined }, { onSuccess: done });
    else adjust.mutate({ productId, qty: signed, reason: reason.trim() }, { onSuccess: done });
  }

  return (
    <>
      <PageHeader title="Stock" subtitle="Stock on hand is the running total of every movement. Nothing is typed over." />
      <div className="grid grid-cols-[minmax(0,1fr)_340px] gap-6">
        <div className="flex flex-col gap-6">
          <Card className="p-0">
            <div className="border-b border-border px-5 py-4">
              <CardTitle>Movement history</CardTitle>
              <select className={inputClass + " max-w-xs"} value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="">All products</option>
                {list.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-secondary/60 text-left text-[12px] uppercase tracking-[0.06em] text-muted-foreground">
                  <th className="px-5 py-3 font-semibold">When</th>
                  <th className="py-3 font-semibold">Product</th>
                  <th className="py-3 font-semibold">Type</th>
                  <th className="py-3 text-right font-semibold">Qty</th>
                  <th className="py-3 font-semibold">Reason</th>
                  <th className="py-3 pr-5 font-semibold">By</th>
                </tr>
              </thead>
              <tbody>
                {(movements.data ?? []).map((m) => (
                  <tr key={m.id} className="border-t border-border">
                    <td className="px-5 py-2.5 text-muted-foreground whitespace-nowrap">{dateTime(m.createdAt)}</td>
                    <td className="py-2.5 font-medium">{m.productName}</td>
                    <td className="py-2.5">{typeLabel[m.type]}</td>
                    <td className={cn("py-2.5 text-right font-semibold tabular-nums", m.qty < 0 ? "text-destructive" : "text-success")}>
                      {m.qty > 0 ? `+${m.qty}` : m.qty}
                    </td>
                    <td className="py-2.5 text-muted-foreground">{m.reason}</td>
                    <td className="py-2.5 pr-5 text-muted-foreground">{m.userName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {movements.data?.length === 0 && <p className="px-5 py-6 text-sm text-muted-foreground">No movements yet.</p>}
          </Card>

          <Card>
            <CardTitle>Low and out of stock</CardTitle>
            {low.length === 0 ? (
              <p className="text-sm text-muted-foreground">Everything is above its reorder level.</p>
            ) : (
              <ul className="grid grid-cols-2 gap-3">
                {low.map((p) => (
                  <li key={p.id} className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold">{p.name}</p>
                      <p className="text-xs text-muted-foreground">Reorder at {p.reorderLevel}</p>
                    </div>
                    <Badge tone={stockTone(p.stock, p.reorderLevel)}>{p.stock <= 0 ? "Out" : `${p.stock} left`}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card className="h-fit">
          <CardTitle>Record stock</CardTitle>
          <div className="mb-4 grid grid-cols-2 gap-2">
            {(["receive", "adjust"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={cn(
                  "h-9 rounded-lg border text-sm font-semibold",
                  mode === m ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-secondary",
                )}
              >
                {m === "receive" ? "Delivery in" : "Correction"}
              </button>
            ))}
          </div>
          <form className="flex flex-col gap-4" onSubmit={submit}>
            <Field label="Product">
              <select className={inputClass} required value={productId} onChange={(e) => setProductId(e.target.value)}>
                <option value="">Choose a product</option>
                {list.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.stock} in stock)
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label={mode === "receive" ? "Quantity received" : "Change (use − to remove)"}
              hint={selected && valid ? `Stock becomes ${selected.stock + signed}` : undefined}
            >
              {mode === "receive" ? (
                <input aria-label="Quantity received" className={inputClass} inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value.replace(/\D/g, ""))} />
              ) : (
                <input
                  aria-label="Quantity change"
                  className={inputClass}
                  inputMode="numeric"
                  placeholder="e.g. -2 for breakage"
                  value={qty}
                  onChange={(e) => setQty(e.target.value.replace(/[^\d-]/g, ""))}
                />
              )}
            </Field>
            <Field label={mode === "receive" ? "Supplier or note (optional)" : "Reason (required)"}>
              <input aria-label="Reason or supplier" className={inputClass} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={mode === "adjust" ? "Spoiled, stolen, counted wrong…" : "Supplier name"} />
            </Field>
            <ErrorText error={error} />
            <Button type="submit" disabled={!valid || busy}>
              {busy ? "Saving…" : mode === "receive" ? "Record delivery" : "Record correction"}
            </Button>
          </form>
        </Card>
      </div>
    </>
  );
}
