/**
 * User domain — UI-facing profile contract.
 *
 * Maps from the auth/Prisma `User` in M3. No secrets or auth internals here —
 * just what the profile UI renders.
 */
export interface UserProfile {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  avatarUrl?: string | null;
  /** ISO date the account was created (for "Member since"). */
  memberSince?: string;
}
