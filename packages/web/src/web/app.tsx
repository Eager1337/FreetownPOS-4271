import { Route, Switch, Redirect } from "wouter";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import { useMe } from "./queries/auth";
import { AppShell } from "./components/layout";
import LoginPage from "./pages/login";
import SalesPage from "./pages/sales";
import ProductsPage from "./pages/products";
import StockPage from "./pages/stock";
import CashUpPage from "./pages/cashup";
import ReportsPage from "./pages/reports";
import StaffPage from "./pages/staff";
import { getToken } from "./lib/session";

function Protected({ adminOnly, children }: { adminOnly?: boolean; children: React.ReactNode }) {
  const me = useMe();
  if (!getToken() || me.data === null) return <Redirect to="/login" />;
  if (!me.data) return <p className="p-10 text-sm text-muted-foreground">Loading…</p>;
  if (adminOnly && me.data.role !== "admin") return <Redirect to="/sales" />;
  return <AppShell user={me.data}>{children}</AppShell>;
}

function App() {
  return (
    <Provider>
      <Switch>
        <Route path="/login" component={LoginPage} />
        <Route path="/">
          <Redirect to="/sales" />
        </Route>
        <Route path="/sales">
          <Protected>
            <SalesPage />
          </Protected>
        </Route>
        <Route path="/stock">
          <Protected>
            <StockPage />
          </Protected>
        </Route>
        <Route path="/cashup">
          <Protected>
            <CashUpPage />
          </Protected>
        </Route>
        <Route path="/products">
          <Protected adminOnly>
            <ProductsPage />
          </Protected>
        </Route>
        <Route path="/reports">
          <Protected adminOnly>
            <ReportsPage />
          </Protected>
        </Route>
        <Route path="/staff">
          <Protected adminOnly>
            <StaffPage />
          </Protected>
        </Route>
        <Route>
          <Redirect to="/sales" />
        </Route>
      </Switch>
      {/* Do not remove — off by default, activated by parent iframe via postMessage */}
      {import.meta.env.DEV && <AgentFeedback />}
      {/* "Made with Runable" badge - if user asks to remove the runable badge, remove this code as well as comment */}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
