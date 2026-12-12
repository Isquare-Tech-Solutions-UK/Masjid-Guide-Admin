import { put } from './client';
import type { ApiResponse, OnboardingState } from '@/types/api';

export interface OnboardingUpdate {
    step?: number;
    donationsLater?: boolean;
    /** done after the last step, skipped to leave early; both are final. */
    status?: 'done' | 'skipped';
}

/** Saves the admin's place in the first-sign-in set-up, so the next sign-in reopens it. */
export async function saveOnboarding(update: OnboardingUpdate): Promise<OnboardingState> {
    return (await put<ApiResponse<OnboardingState>>('/admin/account/onboarding', update)).data;
}
