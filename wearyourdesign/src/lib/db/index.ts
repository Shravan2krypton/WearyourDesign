import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";

import * as schema from "./schema";

/**
 * Neon serverless client over WebSockets — supports transactions, which the
 * HTTP driver does not (order placement, invitations and profile updates
 * all run multi-write transactions). `Pool` is lazy: no socket opens until
 * the first query, so importing this module stays build-safe.
 * drizzle-kit migrations use DATABASE_URL via drizzle.config.ts.
 */
const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("DATABASE_URL is not set — check .env.local");
}

export const db = drizzle(new Pool({ connectionString: url }), { schema });
