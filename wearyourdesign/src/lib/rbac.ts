import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

import { z } from "zod";

import { db } from "@/lib/db";
import { auditLogs } from "@/lib/db/schema";

/* ------------------------------------------------------------------ */
/* Validation schemas (server-side, zod)                               */
/* ------------------------------------------------------------------ */

export const profilePatchSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{6,19}$/, "Enter a valid phone number")
    .optional()
    .or(z.literal("")),
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
    .optional()
    .or(z.literal("")),
  profileImage: z.string().url().max(2000).optional().or(z.literal("")),
});

export const employeeProfilePatchSchema = z.object({
  department: z.string().trim().min(1).max(80).optional(),
  designation: z.string().trim().max(80).optional().or(z.literal("")),
});

export const adminUserPatchSchema = z
  .object({
    role: z.enum(["customer", "employee", "admin"]).optional(),
    status: z.enum(["active", "deactivated"]).optional(),
  })
  .refine((v) => v.role !== undefined || v.status !== undefined, {
    message: "Nothing to update",
  });

export const invitationCreateSchema = z.object({
  email: z.string().trim().email().max(200),
  role: z.enum(["employee", "admin"]).default("employee"),
  department: z.string().trim().max(80).optional(),
  designation: z.string().trim().max(80).optional(),
});

export const invitationAcceptSchema = z.object({
  token: z.string().trim().min(20).max(200),
});

/* ------------------------------------------------------------------ */
/* Tokens                                                              */
/* ------------------------------------------------------------------ */

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function generateInvitationToken(): { token: string; tokenHash: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: hashToken(token) };
}

export function tokensEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

/* ------------------------------------------------------------------ */
/* Audit logging                                                       */
/* ------------------------------------------------------------------ */

export async function auditLog(entry: {
  actorUserId: string;
  action: string;
  targetUserId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  try {
    await db.insert(auditLogs).values({
      actorUserId: entry.actorUserId,
      action: entry.action,
      targetUserId: entry.targetUserId ?? null,
      metadata: entry.metadata ?? null,
    });
  } catch (err) {
    // Auditing must never break the primary operation, but failures are loud.
    console.error("[audit] failed to write audit log:", err);
  }
}

/* ------------------------------------------------------------------ */
/* Rate limiting (per-instance, best-effort for serverless)            */
/* ------------------------------------------------------------------ */

const buckets = new Map<string, { count: number; resetAt: number }>();

/** Fixed-window limiter. Returns true when the request is allowed. */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    // Opportunistic cleanup so the map cannot grow unbounded.
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
    }
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}

export const INVITATION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
