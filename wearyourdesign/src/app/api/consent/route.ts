import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { userConsents } from "@/lib/db/schema";
import { jsonError, requireActiveUser } from "@/lib/api";
import { PRIVACY_VERSION, TERMS_VERSION } from "@/lib/legal";
import { auditLog } from "@/lib/rbac";

/** Latest consent row for the current document versions. */
async function currentConsent(userId: string) {
  const [row] = await db
    .select()
    .from(userConsents)
    .where(
      and(
        eq(userConsents.userId, userId),
        eq(userConsents.termsVersion, TERMS_VERSION),
        eq(userConsents.privacyVersion, PRIVACY_VERSION),
      ),
    )
    .orderBy(desc(userConsents.acceptedAt))
    .limit(1);
  return row ?? null;
}

/** GET /api/consent — whether the user accepted the current document versions. */
export async function GET() {
  const user = await requireActiveUser();
  if (user instanceof NextResponse) return user;
  const consent = await currentConsent(user.id);
  return NextResponse.json({
    ok: true,
    consented: Boolean(consent?.termsAccepted && consent?.privacyAccepted),
    termsVersion: TERMS_VERSION,
    privacyVersion: PRIVACY_VERSION,
    acceptedAt: consent?.acceptedAt ?? null,
  });
}

/**
 * POST /api/consent — record acceptance. Both flags must be explicitly true;
 * consent is never inferred from login. Idempotent per document version.
 */
export async function POST(request: Request) {
  const user = await requireActiveUser();
  if (user instanceof NextResponse) return user;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request body", 400);
  }
  const b = body as Record<string, unknown>;
  if (b.termsAccepted !== true || b.privacyAccepted !== true) {
    return jsonError("You must accept both the Terms & Conditions and the Privacy Policy", 400);
  }
  const method = b.method === "email" ? "email" : "google";

  const existing = await currentConsent(user.id);
  if (existing) {
    return NextResponse.json({ ok: true, consented: true, acceptedAt: existing.acceptedAt });
  }

  const [row] = await db
    .insert(userConsents)
    .values({
      userId: user.id,
      termsAccepted: true,
      privacyAccepted: true,
      termsVersion: TERMS_VERSION,
      privacyVersion: PRIVACY_VERSION,
      consentMethod: method,
    })
    .returning({ acceptedAt: userConsents.acceptedAt });

  await auditLog({
    actorUserId: user.id,
    action: "consent.accept",
    targetUserId: user.id,
    metadata: { termsVersion: TERMS_VERSION, privacyVersion: PRIVACY_VERSION, method },
  });

  return NextResponse.json({ ok: true, consented: true, acceptedAt: row.acceptedAt }, { status: 201 });
}
