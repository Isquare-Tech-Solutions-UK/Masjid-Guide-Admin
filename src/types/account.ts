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

export interface Account {
  me: AccountMe;
  admins: AccountAdmin[];
}

export interface AccountDetails {
  fullName: string;
  mobile: string;
  email: string;
}
