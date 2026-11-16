import * as React from "react";
import { useToday, useSubmitCashUp, useCashHistory } from "../queries/cashup";
import { PageHeader, Card, CardTitle, Button, Field, inputClass, ErrorText, Empty } from "../components/ui/kit";
import { le, signedLe, dayLabel } from "../lib/money";
import { cn } from "@/lib/utils";

export default function CashUpPage() {
  const today = useToday();
  const history = useCashHistory();
  const submit = useSubmitCashUp();
  const [counted, setCounted] = React.useState("");
  const [note, setNote] = React.useState("");

  const t = today.data;
  const countedNum = Number(counted) || 0;
  const diff = t ? countedNum - t.expectedCash : 0;

  if (today.isLoading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (!t) return <ErrorText error={today.error} />;

  return (
    <>
      <PageHeader title="Cash-up" subtitle={`Count the drawer at close. Today is ${dayLabel(t.day)}.`} />
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-6">
        <Card>
          <CardTitle>Expected from sales</CardTitle>
          <dl className="grid grid-cols-2 gap-4">
            <div>
              <dt className="text-xs uppercase tracking-[0.06em] text-muted-foreground">Cash sales</dt>
              <dd className="mt-1 font-display text-3xl font-bold text-primary tabular-nums">{le(t.cash)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.06em] text-muted-foreground">Mobile money (not in drawer)</dt>
              <dd className="mt-1 font-display text-3xl font-bold text-muted-foreground tabular-nums">{le(t.mobile)}</dd>
            </div>
            <div className="col-span-2 text-sm text-muted-foreground">{t.salesCount} sale{t.salesCount === 1 ? "" : "s"} today</div>
          </dl>
        </Card>

        <Card>
          <CardTitle>Counted cash</CardTitle>
          {t.existing ? (
            <div className="flex flex-col gap-3 text-sm">
              <p>Already counted today by {history.data?.find((h) => h.day === t.day)?.counterName ?? "a staff member"}.</p>
              <Row label="Counted" value={le(t.existing.countedCash)} />
              <Row label="Expected" value={le(t.existing.expectedCash)} />
              <Row
                label="Difference"
                value={signedLe(t.existing.discrepancy)}
                tone={t.existing.discrepancy === 0 ? "ok" : "bad"}
              />
              {t.existing.note && <p className="text-muted-foreground">Note: {t.existing.note}</p>}
            </div>
          ) : (
            <form
              className="flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!window.confirm(`Record ${le(countedNum)} counted? This cannot be changed today.`)) return;
                submit.mutate({ countedCash: countedNum, note: note.trim() || undefined });
              }}
            >
              <Field label="Cash in the drawer (Le)">
                <input className={cn(inputClass, "h-12 text-right text-xl font-semibold tabular-nums")} aria-label="Cash in the drawer" inputMode="numeric" required value={counted} onChange={(e) => setCounted(e.target.value.replace(/\D/g, ""))} />
              </Field>
              {counted !== "" && (
                <Row label="Difference" value={signedLe(diff)} tone={diff === 0 ? "ok" : "bad"} />
              )}
              <Field label="Note (explain any difference)">
                <input aria-label="Note explaining the difference" className={inputClass} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. change given wrongly on a Coke sale" />
              </Field>
              <ErrorText error={submit.error} />
              <Button type="submit" size="lg" disabled={counted === "" || submit.isPending}>
                {submit.isPending ? "Saving…" : "Record cash-up"}
              </Button>
            </form>
          )}
        </Card>
      </div>

      <Card className="mt-6 p-0">
        <div className="border-b border-border px-5 py-4">
          <CardTitle>Past cash-ups</CardTitle>
        </div>
        {history.data && history.data.length === 0 ? (
          <div className="px-5"><Empty text="No cash-ups recorded yet." /></div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-secondary/60 text-left text-[12px] uppercase tracking-[0.06em] text-muted-foreground">
                <th className="px-5 py-3 font-semibold">Day</th>
                <th className="py-3 text-right font-semibold">Expected</th>
                <th className="py-3 text-right font-semibold">Counted</th>
                <th className="py-3 text-right font-semibold">Difference</th>
                <th className="py-3 font-semibold">Counted by</th>
                <th className="py-3 pr-5 font-semibold">Note</th>
              </tr>
            </thead>
            <tbody>
              {history.data?.map((h) => (
                <tr key={h.id} className="border-t border-border">
                  <td className="px-5 py-2.5">{dayLabel(h.day)}</td>
                  <td className="py-2.5 text-right tabular-nums">{le(h.expectedCash)}</td>
                  <td className="py-2.5 text-right tabular-nums">{le(h.countedCash)}</td>
                  <td className={cn("py-2.5 text-right font-semibold tabular-nums", h.discrepancy === 0 ? "text-success" : "text-destructive")}>
                    {signedLe(h.discrepancy)}
                  </td>
                  <td className="py-2.5 text-muted-foreground">{h.counterName}</td>
                  <td className="py-2.5 pr-5 text-muted-foreground">{h.note ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: "ok" | "bad" }) {
  return (
    <div className="flex items-center justify-between border-b border-border pb-2">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("font-semibold tabular-nums", tone === "ok" && "text-success", tone === "bad" && "text-destructive")}>{value}</span>
    </div>
  );
}
