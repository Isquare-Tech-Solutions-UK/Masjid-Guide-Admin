import { post, get, put } from './client';
import type {
    ApiResponse,
    LoginRequest,
    LoginResponse,
    RefreshTokenResponse,
    AdminUserResponse,
    MessageResponse,
    ChangePasswordRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
} from '@/types/api';

// ============================================
// Auth API Service
// ============================================

/**
 * Login admin user. The session belongs to one masjid: the backend picks the
 * admin's only masjid, or answers 409 MASJID_CHOICE_REQUIRED with the list
 * (error.details.masjids) when there are several; then call again with one.
 */
export function loginApi(email: string, password: string, masjidId?: string) {
    return post<ApiResponse<LoginResponse>>('/admin/auth/login', {
        email,
        password,
        ...(masjidId ? { masjidId } : {}),
    } satisfies LoginRequest);
}

/**
 * Email a password reset link. Answers the same whether or not the address
 * has an account.
 */
export function forgotPasswordApi(email: string) {
    return post<ApiResponse<MessageResponse>>('/admin/auth/forgot-password', {
        email,
    } satisfies ForgotPasswordRequest);
}

/**
 * Set a new password with the token from a reset or invitation email.
 */
export function resetPasswordApi(token: string, newPassword: string) {
    return post<ApiResponse<MessageResponse>>('/admin/auth/reset-password', {
        token,
        newPassword,
    } satisfies ResetPasswordRequest);
}

/**
 * Refresh access token using HttpOnly cookie
 */
export function refreshTokenApi() {
    return post<ApiResponse<RefreshTokenResponse>>('/admin/auth/refresh');
}

/**
 * Logout current user (revokes all refresh tokens)
 */
export function logoutApi() {
    return post<ApiResponse<MessageResponse>>('/admin/auth/logout');
}

/**
 * Get current authenticated user details
 */
export function getCurrentUserApi() {
    return get<ApiResponse<AdminUserResponse>>('/admin/auth/me');
}

/**
 * Change current user's password
 */
export function changePasswordApi(currentPassword: string, newPassword: string) {
    return put<ApiResponse<MessageResponse>>('/admin/auth/change-password', {
        currentPassword,
        newPassword,
    } satisfies ChangePasswordRequest);
}

/** Who a reset or invitation link is for, and whether it still works. */
export interface ResetLinkInfo {
    email: string;
    purpose: 'reset' | 'invite';
    expired: boolean;
}

/**
 * Check a reset or invitation link before the admin types a password.
 * An unknown token fails with TOKEN_EXPIRED.
 */
export function checkResetLinkApi(token: string) {
    return post<ApiResponse<ResetLinkInfo>>('/admin/auth/reset-password/check', { token });
}
