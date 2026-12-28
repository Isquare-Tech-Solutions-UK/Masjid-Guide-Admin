import type { ApiResponse, ApiErrorResponse } from '@/types/api';

// ============================================
// API Client — fetch-based, no extra deps
// ============================================

// Always same-origin. In production the console is one shared address
// (admin.masjidguide.com) and nginx routes its /api/* to the platform
// backend; the masjid comes from the admin's login, not from the hostname.
// Locally, src/proxy.ts proxies it to BACKEND_API_URL. Never make this a
// NEXT_PUBLIC_* value: those are inlined at build time.
export const API_BASE_URL = '/api/v1';

/**
 * Correlation id header. The backend reads this into its logging MDC, so every
 * server-side log line for a request carries the same id — which makes a
 * user-reported failure traceable end-to-end in Grafana:
 *
 *   {container=~"masjid-.*"} | json | request_id="<id>"
 *
 * Requests still work without it (nginx mints one when absent); sending it from
 * here means the browser knows the id too, so it can be surfaced in errors.
 */
export const REQUEST_ID_HEADER = 'X-Request-Id';

export function newRequestId(): string {
    // randomUUID needs a secure context; fall back for plain-http local setups.
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2, 10)}`;
}

/**
 * Custom error class for API errors
 */
export class ApiError extends Error {
    code: string;
    status: number;
    details?: Record<string, unknown>;
    /** Correlation id of the failed request — quote this when reporting a bug. */
    requestId?: string;

    constructor(
        status: number,
        code: string,
        message: string,
        details?: Record<string, unknown>,
        requestId?: string
    ) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.code = code;
        this.details = details;
        this.requestId = requestId;
    }
}

/**
 * In-memory token store (more secure than localStorage)
 */
let accessToken: string | null = null;

// Explicit login/logout starts a new session. Never retry a late response
// under another account, even if a previous refresh finishes afterwards.
let session = 0;
let signIn = 0;
let refreshing: Promise<void> | null = null;
let pendingSignIn: Promise<boolean> | null = null;
let finishSignIn: ((resumed: boolean) => void) | null = null;
let sessionExpiredListener: (() => void) | null = null;

export function setAccessToken(token: string | null) {
    session++;
    refreshing = null;
    accessToken = token;
    finishSignIn?.(false);
    pendingSignIn = finishSignIn = null;
}

export function resumeAccessToken(token: string) {
    signIn++;
    accessToken = token;
    finishSignIn?.(true);
    pendingSignIn = finishSignIn = null;
}

export function getAccessToken(): string | null {
    return accessToken;
}

export function onSessionExpired(listener: (() => void) | null) {
    sessionExpiredListener = listener;
}

function expireSession() {
    accessToken = null;
    if (!pendingSignIn && sessionExpiredListener) {
        pendingSignIn = new Promise<boolean>((resolve) => { finishSignIn = resolve; });
        sessionExpiredListener();
    }
}

// The refresh cookie is shared by tabs. Compare the two server-issued
// identities before replaying a request, including an upload or a save.
function identity(token: string) {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { sub, masjid_id } = JSON.parse(atob(payload));
    if (!sub || !masjid_id) throw new Error('Missing admin identity');
    return JSON.stringify([sub, masjid_id]);
}

async function refreshAccessToken(token: string, started: number) {
    try {
        const response = await fetch(API_BASE_URL + '/admin/auth/refresh', {
            method: 'POST', credentials: 'include',
        });
        if (started !== session) return;
        if (response.status === 401) return expireSession();
        if (!response.ok) throw new Error('Refresh unavailable');
        const data: ApiResponse<{ accessToken: string }> = await response.json();
        if (started !== session) return;
        const next = data.data.accessToken;
        if (identity(next) !== identity(token)) return expireSession();
        accessToken = next;
    } catch {
        // Keep the token so Try again can attempt recovery after an outage.
        throw new ApiError(503, 'SESSION_UNAVAILABLE', 'Couldn’t reconnect. Please try again.');
    } finally {
        if (started === session) refreshing = null;
    }
}

async function shouldRetry(response: Response, endpoint: string, token: string | null,
    started: { session: number; signIn: number }, retry: boolean, read = false): Promise<boolean> {
    if (!endpoint.startsWith('/admin/') ||
        (endpoint.startsWith('/admin/auth/') && !['/admin/auth/me', '/admin/auth/change-password', '/admin/auth/switch-masjid'].includes(endpoint))) return false;

    // Older API versions resolve the missing tenant before checking auth.
    const legacy = response.status === 400 && token &&
        (await response.clone().json().catch(() => null))?.error?.code === 'MASJID_REQUIRED';
    if ((!legacy && response.status !== 401) || started.session !== session) return false;
    // A delayed failure can arrive after the user completed the dialog.
    if (!read && started.signIn !== signIn) {
        throw new ApiError(401, 'SESSION_CHANGED', 'Check your changes and retry this action.');
    }
    if (!retry) {
        if (legacy) throw new ApiError(400, 'MASJID_REQUIRED', 'Couldn’t load your masjid. Please try again.');
        if (!legacy && token && token === accessToken) expireSession();
        return false;
    }
    if (token && token === accessToken) {
        refreshing ??= refreshAccessToken(token, started.session);
        await refreshing;
    }
    if (started.session !== session) return false;
    if (accessToken && token) return true;
    // Only reads can continue after an interactive sign-in.
    if (pendingSignIn) {
        if (read && await pendingSignIn && started.session === session) return true;
        throw new ApiError(401, 'SESSION_EXPIRED', 'Sign in again, then retry this action.');
    }
    return false;
}

/**
 * Core fetch wrapper with auth, error handling, and auto-refresh
 */
async function request<T>(
    endpoint: string,
    options: RequestInit = {},
    retry = true
): Promise<T> {
    // A fresh id per HTTP attempt — a 401 retry below is a separate request and
    // gets its own, so each one is individually traceable server-side.
    const requestId = newRequestId();

    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        [REQUEST_ID_HEADER]: requestId,
        ...(options.headers as Record<string, string>),
    };

    // Attach access token if available
    const started = { session, signIn };
    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    console.log(`[API Request] ${options.method || 'GET'} ${endpoint} [${requestId}]`);

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
        credentials: 'include', // Send HttpOnly refresh token cookie
    });

    console.log(`[API Response] ${options.method || 'GET'} ${endpoint} -> ${response.status} [${requestId}]`);

    if (await shouldRetry(response, endpoint, token, started, retry, options.method === 'GET')) {
        return request<T>(endpoint, options, false);
    }

    const body = await response.json().catch(() => null);

    if (!response.ok) {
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

// ============================================
// Typed HTTP methods
// ============================================

export function get<T>(endpoint: string): Promise<T> {
    return request<T>(endpoint, { method: 'GET' });
}

export function post<T>(endpoint: string, data?: unknown): Promise<T> {
    return request<T>(endpoint, {
        method: 'POST',
        body: data ? JSON.stringify(data) : undefined,
    });
}

export function put<T>(endpoint: string, data?: unknown): Promise<T> {
    return request<T>(endpoint, {
        method: 'PUT',
        body: data ? JSON.stringify(data) : undefined,
    });
}

export function patch<T>(endpoint: string, data?: unknown): Promise<T> {
    return request<T>(endpoint, {
        method: 'PATCH',
        body: data ? JSON.stringify(data) : undefined,
    });
}

export function del<T>(endpoint: string): Promise<T> {
    return request<T>(endpoint, { method: 'DELETE' });
}

// ============================================
// FormData methods (for file uploads)
// ============================================

/**
 * Executes a fetch request specifically for FormData (multipart/form-data).
 * We omit 'Content-Type' so the browser can set it with the correct boundary.
 */
async function requestFormData<T>(
    endpoint: string,
    method: 'POST' | 'PUT',
    formData: FormData,
    retry = true
): Promise<T> {
    const requestId = newRequestId();

    // Content-Type is deliberately omitted so the browser sets the multipart
    // boundary itself.
    const headers: Record<string, string> = {
        [REQUEST_ID_HEADER]: requestId,
    };

    // Attach access token if available
    const started = { session, signIn };
    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    console.log(`[API Request FormData] ${method} ${endpoint} [${requestId}]`);

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method,
        body: formData,
        headers,
        credentials: 'include',
    });

    console.log(`[API Response FormData] ${method} ${endpoint} -> ${response.status} [${requestId}]`);

    if (await shouldRetry(response, endpoint, token, started, retry)) {
        return requestFormData<T>(endpoint, method, formData, false);
    }

    const body = await response.json().catch(() => null);

    if (!response.ok) {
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

export function postFormData<T>(endpoint: string, formData: FormData): Promise<T> {
    return requestFormData<T>(endpoint, 'POST', formData);
}

export function putFormData<T>(endpoint: string, formData: FormData): Promise<T> {
    return requestFormData<T>(endpoint, 'PUT', formData);
}

/**
 * Downloads a file (CSV, PDF…) from an authenticated endpoint and hands it to
 * the browser as a download. Refreshes the token once on 401, like request().
 */
export async function downloadFile(endpoint: string, filename: string, retry = true): Promise<void> {
    const requestId = newRequestId();
    const headers: Record<string, string> = { [REQUEST_ID_HEADER]: requestId };
    const started = { session, signIn };
    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    const response = await fetch(`${API_BASE_URL}${endpoint}`, { headers, credentials: 'include' });
    if (await shouldRetry(response, endpoint, token, started, retry)) {
        return downloadFile(endpoint, filename, false);
    }

    if (!response.ok) {
        const errorBody = (await response.json().catch(() => null)) as ApiErrorResponse | null;
        throw new ApiError(
            response.status,
            errorBody?.error?.code || 'UNKNOWN_ERROR',
            errorBody?.error?.message || 'The download failed',
            errorBody?.error?.details,
            response.headers.get(REQUEST_ID_HEADER) ?? requestId
        );
    }
    const url = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}
