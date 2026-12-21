import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { userProfiles, users } from "@/lib/db/schema";
import { jsonError, requireUser } from "@/lib/api";
import { auditLog, profilePatchSchema } from "@/lib/rbac";

/** GET /api/profile — own profile + extended profile fields. */
export async function GET() {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;

  const [row] = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
  if (!row) return jsonError("User not found", 404);

  const [profile] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.userId, user.id))
    .limit(1);

  return NextResponse.json({
    ok: true,
    profile: {
      id: row.id,
      name: row.name,
      email: row.email,
      image: row.image,
      role: row.role,
      status: row.status,
      phone: profile?.phone ?? row.phone ?? null,
      dateOfBirth: profile?.dateOfBirth ?? null,
      profileImage: profile?.profileImage ?? row.image ?? null,
      createdAt: row.createdAt,
    },
  });
}

/** PATCH /api/profile — update own name/contact details only. */
export async function PATCH(request: Request) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request body", 400);
  }

  const parsed = profilePatchSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid profile data", 400);
  }
  const data = parsed.data;
  if (Object.keys(data).length === 0) return jsonError("Nothing to update", 400);

  const [existing] = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
  if (!existing) return jsonError("User not found", 404);

  await db.transaction(async (tx) => {
    if (data.name !== undefined) {
      await tx.update(users).set({ name: data.name }).where(eq(users.id, user.id));
    }
    const phone = data.phone === "" ? null : (data.phone ?? null);
    if (data.phone !== undefined || data.dateOfBirth !== undefined || data.profileImage !== undefined) {
      if (data.phone !== undefined) {
        await tx.update(users).set({ phone }).where(eq(users.id, user.id));
      }
      const [profile] = await tx
        .select()
        .from(userProfiles)
        .where(eq(userProfiles.userId, user.id))
        .limit(1);
      const values = {
        phone: data.phone === undefined ? (profile?.phone ?? null) : phone,
        dateOfBirth:
          data.dateOfBirth === undefined
            ? (profile?.dateOfBirth ?? null)
            : data.dateOfBirth === ""
              ? null
              : data.dateOfBirth,
        profileImage:
          data.profileImage === undefined
            ? (profile?.profileImage ?? null)
            : data.profileImage === ""
              ? null
              : data.profileImage,
      };
      if (profile) {
        await tx.update(userProfiles).set(values).where(eq(userProfiles.id, profile.id));
      } else {
        await tx.insert(userProfiles).values({ userId: user.id, ...values });
      }
    }
  });

  await auditLog({
    actorUserId: user.id,
    action: "profile.update",
    targetUserId: user.id,
    metadata: { fields: Object.keys(data) },
  });

  return NextResponse.json({ ok: true });
}
