import * as React from "react";
import { useLogin } from "../queries/auth";
import { Button, Field, inputClass, ErrorText } from "../components/ui/kit";

export default function LoginPage() {
  const login = useLogin();
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-[380px]">
        <div className="mb-8">
          <p className="font-display text-4xl font-bold text-primary">FreetownPOS</p>
          <p className="mt-2 text-sm text-muted-foreground">Sign in to open the till and the stock book.</p>
        </div>
        <form
          className="flex flex-col gap-4 rounded-[10px] border border-border bg-card p-6"
          onSubmit={(e) => {
            e.preventDefault();
            login.mutate({ username, password });
          }}
        >
          <Field label="Username">
            <input aria-label="Username" className={inputClass} autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
          </Field>
          <Field label="Password">
            <input
              aria-label="Password"
              className={inputClass}
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          <ErrorText error={login.error} />
          <Button type="submit" size="lg" disabled={login.isPending || !username || !password}>
            {login.isPending ? "Signing in…" : "Sign in"}
          </Button>
        </form>
        <p className="mt-4 text-xs text-muted-foreground">Demo accounts: admin / admin123 and mariama / cashier123</p>
      </div>
    </div>
  );
}
