/** Owner or admin of this masjid (MG-223). Owners alone change Stripe, bank details and admins. */
export type MasjidRole = 'owner' | 'admin';

/** My account: the signed-in admin and everyone who can sign in to this masjid. */
export interface AccountMe {
  id: string;
  fullName: string;
  mobile: string | null;
  email: string;
  /** A new email waiting for its confirmation link. */
  pendingEmail: string | null;
  /** When that link stops working (24 hours after it was sent). An older server leaves it out. */
  pendingEmailExpiresAt?: string | null;
  role: MasjidRole | null;
}

export type AdminStatus = 'active' | 'invited' | 'expired';

export interface AccountAdmin {
  id: string;
  fullName: string;
  email: string;
  lastLoginAt: string | null;
  status: AdminStatus;
  invitedAt: string | null;
  /** The signed-in admin. */
  you: boolean;
  role: MasjidRole;
}

/** After an invite: who it was for, and whether they already had a login (MG-230). */
export interface InviteOutcome {
  id: string;
  fullName: string;
  email: string;
  /** They already had a Masjid Guide login, so they were added and keep it. */
  existingLogin: boolean;
}

export interface Account {
  me: AccountMe;
  admins: AccountAdmin[];
  /** Only in the answer to an invite. */
  invited?: InviteOutcome | null;
}

/** A masjid the signed-in admin can manage (MG-230). */
export interface MyMasjid {
  id: string;
  slug: string;
  name: string;
  role: MasjidRole;
  /** The masjid this session is for. */
  current: boolean;
}

export interface AccountDetails {
  fullName: string;
  mobile: string;
  email: string;
}
