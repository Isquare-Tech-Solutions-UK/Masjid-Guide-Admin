import { API_BASE_URL, ApiError, REQUEST_ID_HEADER, newRequestId } from './client';
import type { ApiErrorResponse, ApiResponse, MessageResponse } from '@/types/api';

// ============================================
// Staff API: iSquare staff onboard and manage masjids (/staff/**)
// ============================================
//
// Staff sign in separately from masjid admins. The staff token lasts 30
// minutes and has no refresh token, so it is kept for the browser tab only
// (sessionStorage) and staff sign in again when it runs out. It is never sent
// to /admin/** (the backend refuses it there).

const STAFF_TOKEN_KEY = 'masjidguide.staffToken';

export interface StaffToken {
    accessToken: string;
    expiresIn: number;
}

export interface MasjidSummary {
    id: string;
    slug: string;
    name: string;
    status: 'active' | 'suspended' | string;
    timezone: string;
    plan: string;
    createdAt: string;
}

export interface CreateMasjidRequest {
    slug: string;
    name: string;
    timezone?: string;
    adminEmail: string;
    adminFullName: string;
}

export interface OnboardingResult {
    masjid: MasjidSummary;
    adminUserId: string;
    adminEmail: string;
    /** False when the email already had an admin account, which was linked to the masjid. */
    adminCreated: boolean;
}

interface StoredToken {
    token: string;
    expiresAt: number;
}

export function getStaffToken(): string | null {
    if (typeof window === 'undefined') return null;
    try {
        const stored = JSON.parse(window.sessionStorage.getItem(STAFF_TOKEN_KEY) ?? 'null') as StoredToken | null;
        if (!stored || stored.expiresAt <= Date.now()) {
            window.sessionStorage.removeItem(STAFF_TOKEN_KEY);
            return null;
        }
        return stored.token;
    } catch {
        return null;
    }
}

function setStaffToken(token: StaffToken | null) {
    if (token === null) {
        window.sessionStorage.removeItem(STAFF_TOKEN_KEY);
        return;
    }
    const stored: StoredToken = { token: token.accessToken, expiresAt: Date.now() + token.expiresIn * 1000 };
    window.sessionStorage.setItem(STAFF_TOKEN_KEY, JSON.stringify(stored));
}

export function staffLogout() {
    setStaffToken(null);
}

async function staffRequest<T>(method: 'GET' | 'POST', endpoint: string, data?: unknown): Promise<T> {
    const requestId = newRequestId();
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        [REQUEST_ID_HEADER]: requestId,
    };
    const token = getStaffToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/staff${endpoint}`, {
        method,
        headers,
        body: data === undefined ? undefined : JSON.stringify(data),
        credentials: 'omit',
    });
    const body = await response.json().catch(() => null);

    if (!response.ok) {
        if (response.status === 401) {
            setStaffToken(null);
        }
        const errorBody = body as ApiErrorResponse | null;
        throw new ApiError(
            response.status,
            errorBody?.error?.code || 'UNKNOWN_ERROR',
            errorBody?.error?.message || 'An unexpected error occurred',
            errorBody?.error?.details,
            response.headers.get(REQUEST_ID_HEADER) ?? requestId
        );
    }
    return body as T;
}

export async function staffLoginApi(email: string, password: string): Promise<void> {
    const response = await staffRequest<ApiResponse<StaffToken>>('POST', '/auth/login', { email, password });
    setStaffToken(response.data);
}

export function listMasjidsApi() {
    return staffRequest<ApiResponse<MasjidSummary[]>>('GET', '/masjids');
}

export function createMasjidApi(request: CreateMasjidRequest) {
    return staffRequest<ApiResponse<OnboardingResult>>('POST', '/masjids', request);
}

export function setMasjidStatusApi(masjidId: string, status: 'active' | 'suspended') {
    return staffRequest<ApiResponse<MasjidSummary>>('POST', `/masjids/${masjidId}/status`, { status });
}

export function resendInviteApi(masjidId: string, email: string) {
    return staffRequest<ApiResponse<MessageResponse>>('POST', `/masjids/${masjidId}/invite`, { email });
}
