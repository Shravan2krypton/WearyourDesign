import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "./schema";

/**
 * Neon serverless client (HTTP) — works in Node, Edge, and Vercel serverless
 * functions without a persistent connection. `neon()` is lazy: no socket is
 * opened until the first query, so importing this module is build-safe.
 * drizzle-kit migrations use the same DATABASE_URL via drizzle.config.ts.
 */
const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("DATABASE_URL is not set — check .env.local");
}

export const db = drizzle(neon(url), { schema });
