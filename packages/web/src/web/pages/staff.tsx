import * as React from "react";
import { useStaff, useCreateStaff, useSetStaffActive } from "../queries/auth";
import { PageHeader, Card, CardTitle, Button, Field, inputClass, ErrorText, Badge } from "../components/ui/kit";

export default function StaffPage() {
  const staff = useStaff();
  const create = useCreateStaff();
  const setActive = useSetStaffActive();
  const [form, setForm] = React.useState({ username: "", fullName: "", role: "cashier" as "admin" | "cashier", password: "" });

  return (
    <>
      <PageHeader title="Staff" subtitle="Each cashier signs in with their own account, so every sale has a name on it." />
      <div className="grid grid-cols-[minmax(0,1fr)_340px] gap-6">
        <Card className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-secondary/60 text-left text-[12px] uppercase tracking-[0.06em] text-muted-foreground">
                <th className="px-5 py-3 font-semibold">Name</th>
                <th className="py-3 font-semibold">Username</th>
                <th className="py-3 font-semibold">Role</th>
                <th className="py-3 font-semibold">Status</th>
                <th className="py-3 pr-5"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {(staff.data ?? []).map((u) => (
                <tr key={u.id} className="border-t border-border">
                  <td className="px-5 py-3 font-semibold">{u.fullName}</td>
                  <td className="py-3 text-muted-foreground">{u.username}</td>
                  <td className="py-3 capitalize">{u.role}</td>
                  <td className="py-3">
                    <Badge tone={u.active ? "ok" : "neutral"}>{u.active ? "Active" : "Disabled"}</Badge>
                  </td>
                  <td className="py-3 pr-5 text-right">
                    <Button size="sm" variant="outline" disabled={setActive.isPending} onClick={() => setActive.mutate({ id: u.id, active: !u.active })}>
                      {u.active ? "Disable" : "Enable"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <ErrorText error={setActive.error} />
        </Card>

        <Card className="h-fit">
          <CardTitle>Add a staff account</CardTitle>
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              create.mutate(form, {
                onSuccess: () => setForm({ username: "", fullName: "", role: "cashier", password: "" }),
              });
            }}
          >
            <Field label="Full name">
              <input aria-label="Full name" className={inputClass} required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </Field>
            <Field label="Username" hint="3 to 32 characters, no spaces">
              <input aria-label="Username" className={inputClass} required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.replace(/\s/g, "") })} />
            </Field>
            <Field label="Role">
              <select className={inputClass} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as "admin" | "cashier" })}>
                <option value="cashier">Cashier (sell, stock, cash-up)</option>
                <option value="admin">Admin (everything)</option>
              </select>
            </Field>
            <Field label="Temporary password" hint="At least 6 characters">
              <input aria-label="Temporary password" className={inputClass} type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </Field>
            <ErrorText error={create.error} />
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? "Saving…" : "Create account"}
            </Button>
          </form>
        </Card>
      </div>
    </>
  );
}
