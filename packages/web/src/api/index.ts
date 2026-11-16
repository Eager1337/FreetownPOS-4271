import type { RouterClient } from "@orpc/server";
import { createApp } from "./__core/app";
import { ping } from "./routes/ping";
import { auth } from "./routes/auth";
import { products } from "./routes/products";
import { stock } from "./routes/stock";
import { sales } from "./routes/sales";
import { cashup } from "./routes/cashup";
import { reports } from "./routes/reports";

// API features are oRPC procedures, one file per feature in ./routes/,
// composed into this router. Typed end-to-end via the web client (src/web/lib/api.ts).
export const router = {
  ping,
  auth,
  products,
  stock,
  sales,
  cashup,
  reports,
};

export type AppRouter = typeof router;
/** Typed client for the router. */
export type AppRouterClient = RouterClient<AppRouter>;

const app = createApp(router);

export default app;
