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
import { loginApi, logoutApi, getCurrentUserApi, refreshTokenApi } from '@/lib/api/auth';
import { rememberSignIn, shouldEndSessionOnStart } from '@/lib/session-preference';
import { setAccessToken } from '@/lib/api/client';
import { ApiError } from '@/lib/api/client';
import type { AdminUserResponse, MasjidRef } from '@/types/api';

// ============================================
// Auth Context Types
// ============================================

interface AuthState {
    user: AdminUserResponse | null;
    /** The masjid this session manages; it comes from the login. */
    masjid: MasjidRef | null;
    isAuthenticated: boolean;
    isLoading: boolean;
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
    });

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
            });
        } catch {
            // No valid session — clear state
            setAccessToken(null);
            setState({
                user: null,
                masjid: null,
                isAuthenticated: false,
                isLoading: false,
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
            });

            router.push('/dashboard');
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
            setState({
                user: null,
                masjid: null,
                isAuthenticated: false,
                isLoading: false,
            });
            router.push('/login');
        }
    }, [router]);

    const updateUser = useCallback((changes: Partial<AdminUserResponse>) => {
        setState((s) => (s.user ? { ...s, user: { ...s.user, ...changes } } : s));
    }, []);

    return (
        <AuthContext.Provider value={{ ...state, login, logout, updateUser }}>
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
