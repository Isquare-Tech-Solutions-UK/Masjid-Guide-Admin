import { del, get, post, put } from './client';
import type { ApiResponse } from '@/types/api';
import type { Account, AccountDetails, MasjidRole } from '@/types/account';

export async function getAccount(): Promise<Account> {
    return (await get<ApiResponse<Account>>('/admin/account')).data;
}

/** A changed email stays pending until the link sent to it is opened. */
export async function saveDetails(details: AccountDetails): Promise<Account> {
    return (await put<ApiResponse<Account>>('/admin/account/details', details)).data;
}

/** Signs out every other device; this one stays signed in. */
export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await put<ApiResponse<null>>('/admin/account/password', { currentPassword, newPassword });
}

/** Owners only. */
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

/** Public: from the link in the "confirm your new email" message. */
export async function confirmEmail(token: string): Promise<void> {
    await post<ApiResponse<null>>('/admin/auth/confirm-email', { token });
}
