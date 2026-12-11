// ============================================
// API Response Types — matches backend DTOs
// ============================================

/**
 * Standard API success response wrapper
 * All successful responses follow: { data: T, meta: Meta }
 */
export interface ApiResponse<T> {
    data: T;
    meta: {
        timestamp: string;
        requestId: string;
    };
}

/**
 * Standard API error response
 */
export interface ApiErrorResponse {
    error: {
        code: string;
        message: string;
        details?: Record<string, unknown>;
    };
    meta: {
        timestamp: string;
        requestId: string;
    };
}

// ============================================
// Auth Request DTOs
// ============================================

export interface LoginRequest {
    email: string;
    password: string;
    /** Only needed when the admin belongs to more than one masjid. */
    masjidId?: string;
}

/** The masjid an admin session belongs to. */
export interface MasjidRef {
    id: string;
    slug: string;
    name: string;
}

/** Sent with 409 MASJID_CHOICE_REQUIRED, under error.details.masjids. */
export const MASJID_CHOICE_REQUIRED = 'MASJID_CHOICE_REQUIRED';

export interface ForgotPasswordRequest {
    email: string;
}

export interface ResetPasswordRequest {
    token: string;
    newPassword: string;
}

export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
}

// ============================================
// Auth Response DTOs
// ============================================

export interface LoginResponse {
    accessToken: string;
    tokenType: string;
    expiresIn: number;
    user: AdminUserResponse;
    masjid: MasjidRef;
}

export interface RefreshTokenResponse {
    accessToken: string;
    tokenType: string;
    expiresIn: number;
    masjid: MasjidRef;
}

export interface AdminUserResponse {
    id: string;
    username: string;
    email: string;
    fullName: string;
    role: 'super_admin' | 'admin';
    lastLoginAt: string | null;
    createdAt: string;
    /** Still on the temporary password from the Masjid Guide team (MG Console). */
    mustChangePassword?: boolean;
}

export interface MessageResponse {
    message: string;
}
