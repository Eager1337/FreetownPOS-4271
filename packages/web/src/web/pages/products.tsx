import * as React from "react";
import { Pencil, PackagePlus, PackageX } from "lucide-react";
import { useProducts, useSaveProduct, useDeactivateProduct } from "../queries/products";
import { PageHeader, Card, CardTitle, Button, Field, inputClass, ErrorText, Badge, stockTone, Empty } from "../components/ui/kit";
import { le } from "../lib/money";

type Product = { id: string; sku: string; name: string; category: string; costPrice: number; sellPrice: number; reorderLevel: number; stock: number };
type Form = { sku: string; name: string; category: string; costPrice: string; sellPrice: string; reorderLevel: string };
const blank: Form = { sku: "", name: "", category: "", costPrice: "", sellPrice: "", reorderLevel: "5" };

export default function ProductsPage() {
  const products = useProducts();
  const { create, update } = useSaveProduct();
  const deactivate = useDeactivateProduct();
  const [editing, setEditing] = React.useState<Product | null>(null);
  const [form, setForm] = React.useState<Form>(blank);
  const [q, setQ] = React.useState("");
  const list = ((products.data as Product[] | undefined) ?? []).filter(
    (p) => !q || p.name.toLowerCase().includes(q.toLowerCase()) || p.sku.toLowerCase().includes(q.toLowerCase()),
  );
  const busy = create.isPending || update.isPending;
  const saveError = create.error ?? update.error;

  function startEdit(p: Product) {
    setEditing(p);
    setForm({ sku: p.sku, name: p.name, category: p.category, costPrice: String(p.costPrice), sellPrice: String(p.sellPrice), reorderLevel: String(p.reorderLevel) });
    create.reset();
    update.reset();
  }
  function reset() {
    setEditing(null);
    setForm(blank);
    create.reset();
    update.reset();
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      sku: form.sku.trim(),
      name: form.name.trim(),
      category: form.category.trim(),
      costPrice: Number(form.costPrice) || 0,
      sellPrice: Number(form.sellPrice) || 0,
      reorderLevel: Number(form.reorderLevel) || 0,
    };
    if (editing) update.mutate({ id: editing.id, ...payload }, { onSuccess: reset });
    else create.mutate(payload, { onSuccess: reset });
  }
  const margin = Number(form.sellPrice) > 0 ? Math.round(((Number(form.sellPrice) - Number(form.costPrice)) / Number(form.sellPrice)) * 100) : null;

  return (
    <>
      <PageHeader title="Products" subtitle="The price list. Changing a price here affects new sales only." />
      <div className="grid grid-cols-[minmax(0,1fr)_340px] gap-6">
        <Card className="p-0">
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
            <input aria-label="Search products" className={inputClass + " max-w-xs"} placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
            <span className="text-sm text-muted-foreground">{list.length} active</span>
          </div>
          {list.length === 0 && !products.isLoading ? (
            <div className="px-5"><Empty text="No products yet. Add the first one on the right." /></div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-secondary/60 text-left text-[12px] uppercase tracking-[0.06em] text-muted-foreground">
                  <th className="px-5 py-3 font-semibold">Product</th>
                  <th className="py-3 font-semibold">SKU</th>
                  <th className="py-3 text-right font-semibold">Cost</th>
                  <th className="py-3 text-right font-semibold">Price</th>
                  <th className="py-3 text-right font-semibold">Stock</th>
                  <th className="py-3 pr-5"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p.id} className="border-t border-border hover:bg-secondary/40">
                    <td className="px-5 py-3">
                      <p className="font-semibold">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.category}</p>
                    </td>
                    <td className="py-3 text-muted-foreground">{p.sku}</td>
                    <td className="py-3 text-right tabular-nums">{le(p.costPrice)}</td>
                    <td className="py-3 text-right font-semibold tabular-nums">{le(p.sellPrice)}</td>
                    <td className="py-3 text-right">
                      <Badge tone={stockTone(p.stock, p.reorderLevel)}>{p.stock}</Badge>
                    </td>
                    <td className="py-3 pr-5">
                      <div className="flex justify-end gap-1">
                        <Button size="sm" variant="ghost" onClick={() => startEdit(p)} aria-label={`Edit ${p.name}`}>
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          aria-label={`Remove ${p.name}`}
                          disabled={deactivate.isPending}
                          onClick={() => {
                            if (window.confirm(`Remove ${p.name} from the price list? Its history is kept.`)) deactivate.mutate({ id: p.id });
                          }}
                        >
                          <PackageX className="size-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        <Card className="h-fit">
          <CardTitle>{editing ? `Edit ${editing.name}` : "New product"}</CardTitle>
          <form className="flex flex-col gap-4" onSubmit={submit}>
            <Field label="Name">
              <input aria-label="Name" className={inputClass} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="SKU">
                <input aria-label="SKU" className={inputClass} required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
              </Field>
              <Field label="Category">
                <input aria-label="Category" className={inputClass} required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Cost (Le)">
                <input aria-label="Cost in Le" className={inputClass} inputMode="numeric" required value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value.replace(/\D/g, "") })} />
              </Field>
              <Field label="Price (Le)" hint={margin !== null ? `Margin ${margin}%` : undefined}>
                <input aria-label="Price in Le" className={inputClass} inputMode="numeric" required value={form.sellPrice} onChange={(e) => setForm({ ...form, sellPrice: e.target.value.replace(/\D/g, "") })} />
              </Field>
            </div>
            <Field label="Reorder level" hint="Alert when stock falls to this number or below">
              <input aria-label="Reorder level" className={inputClass} inputMode="numeric" value={form.reorderLevel} onChange={(e) => setForm({ ...form, reorderLevel: e.target.value.replace(/\D/g, "") })} />
            </Field>
            <ErrorText error={saveError} />
            <div className="flex gap-2">
              <Button type="submit" disabled={busy} className="flex-1">
                {editing ? <Pencil className="size-4" /> : <PackagePlus className="size-4" />}
                {busy ? "Saving…" : editing ? "Save changes" : "Add product"}
              </Button>
              {editing && (
                <Button type="button" variant="outline" onClick={reset}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>
    </>
  );
}
