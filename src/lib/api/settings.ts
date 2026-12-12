import { get, post, put, patch, del, postFormData } from './client';
import type { ApiResponse } from '@/types/api';
import type {
    MasjidSettingsResponse,
    StripeSettingsResponse,
    DonationOptions,
    UpdateMasjidSettingsRequest,
    UpdatePaymentSettingsRequest,
} from '@/types/settings';

export async function getSettings(): Promise<MasjidSettingsResponse> {
    const response = await get<ApiResponse<MasjidSettingsResponse>>('/admin/settings');
    return response.data;
}

export async function updateSettings(data: UpdateMasjidSettingsRequest): Promise<MasjidSettingsResponse> {
    const response = await post<ApiResponse<MasjidSettingsResponse>>('/admin/settings', data);
    return response.data;
}

/** POST /admin/settings/logo: a square PNG or JPEG of at least 1024 × 1024, up to 5 MB. */
export async function uploadLogo(file: File): Promise<MasjidSettingsResponse> {
    const form = new FormData();
    form.append('file', file);
    const response = await postFormData<ApiResponse<MasjidSettingsResponse>>('/admin/settings/logo', form);
    return response.data;
}

export async function updatePaymentSettings(data: UpdatePaymentSettingsRequest): Promise<MasjidSettingsResponse> {
    const response = await post<ApiResponse<MasjidSettingsResponse>>('/admin/settings/payment', data);
    return response.data;
}

export async function getStripeStatus(): Promise<StripeSettingsResponse> {
    const response = await get<ApiResponse<StripeSettingsResponse>>('/admin/settings/stripe');
    return response.data;
}

/** Owners only: the Stripe page to send the admin to (Stripe Connect). */
export async function startStripeConnect(): Promise<string> {
    const response = await post<ApiResponse<{ url: string }>>('/admin/settings/stripe/connect');
    return response.data.url;
}

/** Owners only: finishes the connection with what Stripe sent back to /stripe/callback. */
export async function completeStripeConnect(code: string, state: string): Promise<StripeSettingsResponse> {
    const response = await post<ApiResponse<StripeSettingsResponse>>('/admin/settings/stripe/connect/complete', { code, state });
    return response.data;
}

/** Owners only: disconnects the masjid's Stripe account. Donations stop. */
export async function disconnectStripe(): Promise<StripeSettingsResponse> {
    const response = await del<ApiResponse<StripeSettingsResponse>>('/admin/settings/stripe');
    return response.data;
}

export async function getDonationOptions(): Promise<DonationOptions> {
    const response = await get<ApiResponse<DonationOptions>>('/admin/settings/donations');
    return response.data;
}

/** Changes only the options given. */
export async function updateDonationOptions(change: Partial<DonationOptions>): Promise<DonationOptions> {
    const response = await patch<ApiResponse<DonationOptions>>('/admin/settings/donations', change);
    return response.data;
}

export interface DonationCauseListResponseData {
    cause: string[];
}

export async function getDonationCauses(): Promise<string[]> {
    const response = await get<ApiResponse<DonationCauseListResponseData>>('/admin/donation-cause');
    return response.data.cause || [];
}

export async function createDonationCause(cause: string): Promise<string[]> {
    const response = await post<ApiResponse<DonationCauseListResponseData>>('/admin/donation-cause', {
        data: { cause }
    });
    return response.data.cause || [];
}

export async function updateDonationCause(oldCause: string, newCause: string): Promise<string[]> {
    const response = await put<ApiResponse<DonationCauseListResponseData>>('/admin/donation-cause', {
        oldCause,
        newCause
    });
    return response.data.cause || [];
}

export async function deleteDonationCause(cause: string): Promise<string[]> {
    const response = await del<ApiResponse<DonationCauseListResponseData>>(`/admin/donation-cause?cause=${encodeURIComponent(cause)}`);
    return response.data.cause || [];
}

/** GET /admin/home/summary: the numbers on the Home page. */
export interface HomeSummary {
    today: string;
    donations: {
        thisMonth: number;
        lastMonth: number;
        last30Days: { date: string; total: number }[];
        giftsLast30Days: number;
        coveredFeeShare: number | null;
    };
    events: { upcoming: number; nextSevenDays: number };
    announcementReach: { last30Days: number | null; previous30Days: number | null; devices: number };
}

export async function getHomeSummary(): Promise<HomeSummary> {
    const response = await get<ApiResponse<HomeSummary>>('/admin/home/summary');
    return response.data;
}
