import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Types } from "mongoose";
import { connectToDatabase } from "@/server/db/connection";
import { UserProfileModel, type UserProfile } from "@/server/db/models/user-profile";
import { evaluateAccess, type AccessRequirement } from "./access";
import { getAuth } from "./auth";
import { resolveProfileAction } from "./profile-link";
import type { CurrentUser } from "./types";

type ProfileDoc = UserProfile & { _id: Types.ObjectId };

function toCurrentUser(profile: ProfileDoc, authUserId: string): CurrentUser {
  return {
    id: profile._id.toString(),
    authUserId,
    name: profile.name,
    email: profile.email,
    role: profile.role as CurrentUser["role"],
    departmentId: profile.departmentId ? profile.departmentId.toString() : null,
    active: profile.active,
  };
}

const isDuplicateKeyError = (error: unknown): boolean =>
  typeof error === "object" && error !== null && (error as { code?: number }).code === 11000;

/**
 * The signed-in person with their application profile, or null.
 * Cached per request so layouts and pages share one lookup.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return null;

  await connectToDatabase();
  const { id: authUserId, email, name } = session.user;

  const byAuthUserId = await UserProfileModel.findOne({ authUserId }).lean<ProfileDoc>();
  const byEmail = byAuthUserId
    ? null
    : await UserProfileModel.findOne({ email: email.toLowerCase() }).lean<ProfileDoc>();

  const resolution = resolveProfileAction({
    byAuthUserId: byAuthUserId ? { id: byAuthUserId._id.toString(), authUserId } : null,
    byEmail: byEmail ? { id: byEmail._id.toString(), authUserId: byEmail.authUserId ?? null } : null,
  });

  if (resolution.action === "use" && byAuthUserId) return toCurrentUser(byAuthUserId, authUserId);
  // An unrelated profile already owns this email: signed in, but no access.
  if (resolution.action === "conflict") return null;

  try {
    const created = await UserProfileModel.create({
      authUserId,
      name,
      email: email.toLowerCase(),
      role: "citizen",
      departmentId: null,
      active: true,
    });
    return toCurrentUser(created.toObject() as ProfileDoc, authUserId);
  } catch (error) {
    // Two requests can race to create the first profile; the loser reads the winner's.
    if (!isDuplicateKeyError(error)) throw error;
    const existing = await UserProfileModel.findOne({ authUserId }).lean<ProfileDoc>();
    return existing ? toCurrentUser(existing, authUserId) : null;
  }
});

/** For pages and layouts: redirects anonymous visitors to the sign-in page. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!user.active) redirect("/login?error=inactive");
  return user;
}

/** For pages restricted to some roles or a permission: shows "not found" otherwise. */
export async function requireAccess(requirement: AccessRequirement): Promise<CurrentUser> {
  const user = await requireUser();
  if (!evaluateAccess(user, requirement).allowed) notFound();
  return user;
}
