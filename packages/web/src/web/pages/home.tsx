import { ArrowRight, BarChart3, Boxes, CheckCircle2, ClipboardList, CreditCard, ReceiptText, ShieldCheck, Store, Users } from "lucide-react";
import { Link } from "wouter";
import { getToken } from "../lib/session";
import { ThemeToggleCompact } from "../components/theme-toggle";

const problems = [
  ["Manual records", "Handwritten sales and stock records are slow to search and easy to lose.", ReceiptText],
  ["Stock uncertainty", "Owners need a quick view of what is on hand, what is low and what is already ordered.", Boxes],
  ["Cash and credit", "Daily cash, expenses and customer tabs need a consistent record.", CreditCard],
];
const solutions = [
  ["Fast checkout", "Search or scan products, take cash/mobile money/credit and issue a receipt.", CheckCircle2],
  ["Stock control", "Receive deliveries, adjust stock with reasons, count stock and identify reorder priorities.", Boxes],
  ["Business visibility", "Track expenses, profit, suppliers, customers, staff activity and audit history.", BarChart3],
];
const steps = [
  ["Set up the shop", "Create the owner account and personalise the shop name, contact details, receipt header/footer, store code and currency label."],
  ["Prepare products", "Add products, prices, opening quantities and barcodes. A separate local practice database can load the fictional training catalogue."],
  ["Sell and control", "Make sales, reprint receipts, monitor stock, manage credit, complete cash-up and review reports."],
];

export default function HomePage() {
  const target = getToken() ? "/sales" : "/login";
  return <div className="min-h-screen bg-background">
    <header className="sticky top-0 z-20 border-b border-border-soft bg-background/95 backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link to="/" className="flex items-center gap-3 text-base font-extrabold"><span className="grid size-9 place-items-center rounded-lg bg-accent text-accent-foreground">F</span>FreetownPOS</Link>
        <div className="flex items-center gap-4">
          <a href="#problem" className="hidden text-sm font-semibold hover:underline lg:block">Why it exists</a>
          <a href="#workflow" className="hidden text-sm font-semibold hover:underline lg:block">How it works</a>
          <ThemeToggleCompact />
          <Link to={target} className="rounded-md border border-border px-3 py-2 text-sm font-bold">Open POS</Link>
        </div>
      </nav>
    </header>
    <main>
      <section className="mx-auto grid max-w-7xl gap-10 border-b border-border-soft px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1.15fr_.85fr] lg:items-center lg:gap-16">
        <div>
          <p className="mb-6 inline-flex items-center gap-2 border border-border-soft px-3 py-2 text-xs font-bold uppercase tracking-widest"><Store className="size-4" /> Built for small shops in Freetown</p>
          <h1 className="max-w-4xl text-5xl font-extrabold tracking-[-0.055em] sm:text-7xl">A clearer way to run your shop.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">FreetownPOS connects checkout, stock control, customer credit, suppliers, expenses and reporting in one practical point-of-sale system.</p>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <Link to={target} className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 font-bold text-accent-foreground">Open the POS <ArrowRight className="size-4" /></Link>
            <a className="font-bold underline underline-offset-4" href="#workflow">See the workflow</a>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4" /> Role-based access</span>
            <span className="inline-flex items-center gap-2"><Boxes className="size-4" /> Offline-ready</span>
            <span className="inline-flex items-center gap-2"><Users className="size-4" /> Staff & customers</span>
          </div>
        </div>
        <div className="border border-border bg-surface p-5 sm:p-7" aria-label="FreetownPOS example workflow">
          <div className="flex items-center justify-between border-b border-border-soft pb-4"><div className="text-sm font-bold">Counter workflow</div><span className="bg-accent px-2 py-1 text-xs font-bold text-accent-foreground">EXAMPLE</span></div>
          <div className="space-y-4 py-5">
            {["Search / scan product", "Confirm quantity and discount", "Choose payment method", "Save sale + receipt + stock update"].map((x,i)=><div key={x} className="flex gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-xs font-bold">{i+1}</span><span className="text-sm">{x}</span></div>)}
          </div>
          <div className="border-t border-border-soft pt-4 text-sm text-muted-foreground">The same transaction becomes part of the receipt history, stock movement and reporting trail.</div>
        </div>
      </section>

      <section id="problem" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-14 sm:px-8 sm:py-20">
        <p className="text-xs font-extrabold uppercase tracking-widest text-muted-foreground">The local problem</p>
        <h2 className="mt-2 max-w-3xl text-3xl sm:text-5xl">Turn everyday shop problems into visible, repeatable processes.</h2>
        <div className="mt-8 grid gap-px border border-border-soft bg-border-soft md:grid-cols-3">{problems.map(([title,detail,Icon])=><article key={title as string} className="bg-surface p-6 sm:p-8"><Icon className="mb-5 size-6"/><h3 className="text-xl font-bold">{title as string}</h3><p className="mt-3 text-muted-foreground">{detail as string}</p></article>)}</div>
      </section>

      <section className="border-y border-border-soft bg-surface/40">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
          <p className="text-xs font-extrabold uppercase tracking-widest text-muted-foreground">The solution</p>
          <div className="mt-6 grid gap-8 md:grid-cols-3">{solutions.map(([title,detail,Icon])=><article key={title as string}><Icon className="size-6"/><h3 className="mt-4 text-xl font-bold">{title as string}</h3><p className="mt-2 text-muted-foreground">{detail as string}</p></article>)}</div>
        </div>
      </section>

      <section id="workflow" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-14 sm:px-8 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr]">
          <div><p className="text-xs font-extrabold uppercase tracking-widest text-muted-foreground">Quick start</p><h2 className="mt-2 text-3xl sm:text-5xl">From setup to a controlled daily operation.</h2></div>
          <ol className="divide-y divide-border-soft border-y border-border-soft">{steps.map(([name,detail],i)=><li key={name} className="grid grid-cols-[2.5rem_1fr] gap-4 py-5"><span className="grid size-9 place-items-center rounded-md bg-accent font-bold text-accent-foreground">{i+1}</span><div><h3 className="text-lg font-bold">{name}</h3><p className="mt-1 text-muted-foreground">{detail}</p></div></li>)}</ol>
        </div>
      </section>

      <section className="border-t border-border-soft">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-14 sm:px-8 sm:py-16 md:flex-row md:items-center md:justify-between">
          <div><p className="text-xs font-extrabold uppercase tracking-widest text-muted-foreground">Ready to use</p><h2 className="mt-2 text-3xl">Open the counter and start working.</h2><p className="mt-2 text-muted-foreground">Use a real shop database or the clearly labelled local practice dataset for rehearsal.</p></div>
          <Link to={target} className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 font-bold text-accent-foreground">Open FreetownPOS <ArrowRight className="size-4" /></Link>
        </div>
      </section>
    </main>
    <footer className="border-t border-border-soft px-5 py-7"><div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 text-sm text-muted-foreground"><span>FreetownPOS · COMP318 Major Project</span><span>Freetown, Sierra Leone</span></div></footer>
  </div>;
}
