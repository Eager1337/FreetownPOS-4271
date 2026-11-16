import * as React from "react";
import { Link, useLocation } from "wouter";
import { ShoppingCart, Package, Boxes, Wallet, BarChart3, Users, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLogout } from "../queries/auth";

type User = { id: string; fullName: string; role: "admin" | "cashier" };

const nav = [
  { href: "/sales", label: "Sales", icon: ShoppingCart, admin: false },
  { href: "/stock", label: "Stock", icon: Boxes, admin: false },
  { href: "/cashup", label: "Cash-up", icon: Wallet, admin: false },
  { href: "/products", label: "Products", icon: Package, admin: true },
  { href: "/reports", label: "Reports", icon: BarChart3, admin: true },
  { href: "/staff", label: "Staff", icon: Users, admin: true },
];

export function AppShell({ user, children }: { user: User; children: React.ReactNode }) {
  const [location] = useLocation();
  const logout = useLogout();
  const items = nav.filter((n) => !n.admin || user.role === "admin");

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-[232px] shrink-0 flex-col bg-sidebar px-4 py-6 text-sidebar-foreground">
        <div className="mb-8 px-2">
          <p className="font-display text-[22px] font-bold leading-none">FreetownPOS</p>
          <p className="mt-1.5 text-xs opacity-70">Provisions &amp; stock</p>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          {items.map((item) => {
            const active = location === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active ? "bg-sidebar-primary text-sidebar-primary-foreground" : "hover:bg-sidebar-accent",
                )}
              >
                <Icon className="size-[18px]" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-sidebar-border pt-4 px-2">
          <p className="text-sm font-semibold">{user.fullName}</p>
          <p className="text-xs capitalize opacity-70">{user.role}</p>
          <button
            onClick={() => logout.mutate({})}
            className="mt-3 inline-flex items-center gap-2 text-xs font-medium opacity-80 hover:opacity-100"
          >
            <LogOut className="size-3.5" /> Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-10 py-8">{children}</main>
    </div>
  );
}

