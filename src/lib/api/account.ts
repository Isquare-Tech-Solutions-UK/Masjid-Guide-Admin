import { del, get, post, put } from './client';
import type { ApiResponse } from '@/types/api';
import type { Account, AccountDetails, MasjidRole, MyMasjid } from '@/types/account';

export async function getAccount(): Promise<Account> {
    return (await get<ApiResponse<Account>>('/admin/account')).data;
}

/** A changed email stays pending until the link sent to it is opened. */
export async function saveDetails(details: AccountDetails): Promise<Account> {
    return (await put<ApiResponse<Account>>('/admin/account/details', details)).data;
}

/** A fresh 24-hour link for the email change waiting to be confirmed; the old link stops working. */
export async function resendEmailConfirmation(): Promise<Account> {
    return (await post<ApiResponse<Account>>('/admin/account/email/resend')).data;
}

/** Drops the email change waiting to be confirmed; the email stays as it is. */
export async function cancelEmailChange(): Promise<Account> {
    return (await del<ApiResponse<Account>>('/admin/account/email/pending')).data;
}

/** Every masjid you can manage; `current` is this session's (MG-230). */
export async function getMyMasjids(): Promise<MyMasjid[]> {
    return (await get<ApiResponse<MyMasjid[]>>('/admin/account/masjids')).data;
}

/** Signs out every other device; this one stays signed in. */
export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await put<ApiResponse<null>>('/admin/account/password', { currentPassword, newPassword });
}

/** Owners only. Someone who already has a login is added and keeps it: see `invited.existingLogin`. */
export async function inviteAdmin(fullName: string, email: string, role: MasjidRole = 'admin'): Promise<Account> {
    return (await post<ApiResponse<Account>>('/admin/account/admins', { fullName, email, role })).data;
}

/** Owners only: make someone an owner or an admin. A masjid always keeps one owner. */
export async function changeAdminRole(id: string, role: MasjidRole): Promise<Account> {
    return (await put<ApiResponse<Account>>(`/admin/account/admins/${id}/role`, { role })).data;
}

export async function resendInvite(id: string): Promise<Account> {
    return (await post<ApiResponse<Account>>(`/admin/account/admins/${id}/resend`)).data;
}

/** Removes an admin or cancels an invite; they are signed out straight away. */
export async function removeAdmin(id: string): Promise<Account> {
    return (await del<ApiResponse<Account>>(`/admin/account/admins/${id}`)).data;
}

/** Undo for a cancelled invite (within a minute): the same link works again. */
export async function restoreInvite(id: string): Promise<Account> {
    return (await post<ApiResponse<Account>>(`/admin/account/admins/${id}/restore`)).data;
}

/**
 * Public: from the link in the "confirm your new email" message. Fails with
 * TOKEN_EXPIRED (old link), LINK_USED (already confirmed) or LINK_INVALID.
 */
export async function confirmEmail(token: string): Promise<void> {
    await post<ApiResponse<null>>('/admin/auth/confirm-email', { token });
}
