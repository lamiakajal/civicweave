import type { Role } from "@/domain/roles";

/** The signed-in person as the application sees them: identity plus role and scope. */
export interface CurrentUser {
  /** Profile id (user_profiles._id). Used for ownership and assignment checks. */
  id: string;
  /** Id of the account in the authentication system. */
  authUserId: string;
  name: string;
  email: string;
  role: Role;
  departmentId: string | null;
  active: boolean;
}
