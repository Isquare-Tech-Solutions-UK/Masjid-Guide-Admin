'use client';

import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { rememberTemporaryPassword } from '@/lib/temporary-password';
import { afterPasswordPath } from '@/lib/onboarding';
import { loginApi, logoutApi, getCurrentUserApi, refreshTokenApi, switchMasjidApi } from '@/lib/api/auth';
import { resetMasjidLogo } from '@/lib/masjid-logo';
import { rememberSignIn, shouldEndSessionOnStart } from '@/lib/session-preference';
import { onSessionExpired, resumeAccessToken, setAccessToken } from '@/lib/api/client';
import { ApiError } from '@/lib/api/client';
import type { AdminUserResponse, MasjidRef } from '@/types/api';
import { setMasjidZone } from '@/lib/masjid-time';

// ============================================
// Auth Context Types
// ============================================

interface AuthState {
    user: AdminUserResponse | null;
    /** The masjid this session manages; it comes from the login. */
    masjid: MasjidRef | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    /** The session ran out while a page was open; the page stays and asks to sign in again. */
    sessionExpired: boolean;
}

interface AuthContextType extends AuthState {
    /**
     * Throws ApiError MASJID_CHOICE_REQUIRED when the admin belongs to several
     * masjids and no masjidId was given; call again with the chosen one.
     */
    login: (email: string, password: string, masjidId?: string) => Promise<void>;
    logout: () => Promise<void>;
    /** Shows changed details (e.g. a new name from My account) without signing in again. */
    updateUser: (changes: Partial<AdminUserResponse>) => void;
    /** Signs in again from the session-expired dialog, staying on the same page. */
    resumeSession: (email: string, password: string) => Promise<void>;
    /**
     * Moves the session to another masjid the admin manages (MG-230) and opens
     * its home page fresh, so nothing from the last masjid stays on screen.
     */
    switchMasjid: (masjidId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ============================================
// Auth Provider
// ============================================

export function AuthProvider({ children }: { children: ReactNode }) {
    const router = useRouter();
    const [state, setState] = useState<AuthState>({
        user: null,
        masjid: null,
        isAuthenticated: false,
        isLoading: true, // true while checking existing session
        sessionExpired: false,
    });
    // Before the children render, so every time they show is in the masjid's zone (MG-218).
    setMasjidZone(state.masjid?.timezone);

    /**
     * Try to restore session on mount using the refresh token cookie
     */
    const initializeAuth = useCallback(async () => {
        try {
            // "Keep me signed in" was unticked and the browser was closed since.
            if (shouldEndSessionOnStart()) {
                await logoutApi().catch(() => undefined);
                throw new Error('Session ended with the browser');
            }

            // Try refreshing the token (uses HttpOnly cookie)
            const refreshResponse = await refreshTokenApi();
            setAccessToken(refreshResponse.data.accessToken);

            // Fetch user info with the new token
            const userResponse = await getCurrentUserApi();
            setState({
                user: userResponse.data,
                masjid: refreshResponse.data.masjid ?? null,
                isAuthenticated: true,
                isLoading: false,
                sessionExpired: false,
            });
        } catch {
            // No valid session — clear state
            setAccessToken(null);
            setState({
                user: null,
                masjid: null,
                isAuthenticated: false,
                isLoading: false,
                sessionExpired: false,
            });
        }
    }, []);

    useEffect(() => {
        initializeAuth();
    }, [initializeAuth]);

    /**
     * Login with email and password
     */
    const login = useCallback(
        async (email: string, password: string, masjidId?: string) => {
            const response = await loginApi(email, password, masjidId);
            const { accessToken, user, masjid } = response.data;

            setAccessToken(accessToken);
            rememberSignIn();
            setState({
                user,
                masjid: masjid ?? null,
                isAuthenticated: true,
                isLoading: false,
                sessionExpired: false,
            });

            // First sign-in with the temporary password from our team (13.01).
            if (user.mustChangePassword) {
                rememberTemporaryPassword(password);
                router.push('/choose-password');
            } else {
                // Our team's set-up waits until they finish or skip it (13.02).
                router.push(afterPasswordPath(user));
            }
        },
        [router]
    );

    /**
     * Logout — revoke tokens and redirect
     */
    const logout = useCallback(async () => {
        try {
            await logoutApi();
        } catch (error) {
            // Log but don't block logout UX
            if (error instanceof ApiError) {
                console.warn('Logout API call failed:', error.message);
            }
        } finally {
            setAccessToken(null);
            resetMasjidLogo();
            setState({
                user: null,
                masjid: null,
                isAuthenticated: false,
                isLoading: false,
                sessionExpired: false,
            });
            router.push('/login');
        }
    }, [router]);

    useEffect(() => {
        if (!state.isAuthenticated) return;
        onSessionExpired(() => setState((s) => (s.isAuthenticated ? { ...s, sessionExpired: true } : s)));
        return () => onSessionExpired(null);
    }, [state.isAuthenticated]);

    const resumeSession = useCallback(async (email: string, password: string) => {
        const response = await loginApi(email, password, state.masjid?.id);
        resumeAccessToken(response.data.accessToken);
        rememberSignIn();
        setState((s) => ({ ...s, user: response.data.user, masjid: response.data.masjid ?? s.masjid, sessionExpired: false }));
    }, [state.masjid?.id]);

    const switchMasjid = useCallback(async (masjidId: string) => {
        const response = await switchMasjidApi(masjidId);
        setAccessToken(response.data.accessToken);
        resetMasjidLogo();
        // A full load: every page's data, the logo and the time zone come from the new masjid.
        window.location.assign('/dashboard');
    }, []);

    const updateUser = useCallback((changes: Partial<AdminUserResponse>) => {
        setState((s) => (s.user ? { ...s, user: { ...s.user, ...changes } } : s));
    }, []);

    return (
        <AuthContext.Provider value={{ ...state, login, logout, updateUser, resumeSession, switchMasjid }}>
            {children}
        </AuthContext.Provider>
    );
}

// ============================================
// Hook
// ============================================

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
