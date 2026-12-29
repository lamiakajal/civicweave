export interface ProfileRef {
  id: string;
  authUserId?: string | null;
}

export type ProfileResolution =
  | { action: "use"; profileId: string }
  | { action: "create" }
  | { action: "conflict" };

/**
 * Decides how a freshly authenticated account maps to an application profile.
 *
 * Profiles are never linked by email at runtime. Otherwise anyone could register
 * with the email of a seeded staff or admin profile and inherit its role. Linking
 * seeded demo profiles to their accounts is done explicitly by the demo seed script.
 */
export function resolveProfileAction(input: {
  byAuthUserId: ProfileRef | null;
  byEmail: ProfileRef | null;
}): ProfileResolution {
  if (input.byAuthUserId) return { action: "use", profileId: input.byAuthUserId.id };
  if (input.byEmail) return { action: "conflict" };
  return { action: "create" };
}
