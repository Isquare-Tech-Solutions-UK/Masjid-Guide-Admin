/** My account: the signed-in admin and everyone who can sign in to this masjid. */
export interface AccountMe {
  id: string;
  fullName: string;
  mobile: string | null;
  email: string;
  /** A new email waiting for its confirmation link. */
  pendingEmail: string | null;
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
