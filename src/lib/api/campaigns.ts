import { get, post, put, patch, del } from './client';
import type { Campaign, Donation } from '@/types';
import type { ApiResponse } from '@/types/api';
import type { PaginatedResponse } from './events';

/** The admin filter tabs. Active includes paused; ended means closed early. */
export type CampaignFilter = 'active' | 'draft' | 'completed' | 'ended';

export interface GetCampaignsParams {
    status?: CampaignFilter;
    search?: string;
    page?: number;
    size?: number;
}

export interface CampaignOptions {
    showOnApp?: boolean;
    showOnWebsite?: boolean;
    showOnTv?: boolean;
    closeOnGoal?: boolean;
    suggestedAmounts?: number[];
    showRecentDonors?: boolean;
}

export interface CreateCampaignData extends CampaignOptions {
    title: string;
    description?: string;
    category?: string;
    goalAmount: number;
    startDate: string; // ISO date string: YYYY-MM-DD
    endDate?: string;  // ISO date string: YYYY-MM-DD
    status?: 'draft' | 'active';
}

export interface UpdateCampaignData extends CampaignOptions {
    title: string;
    description?: string;
    category?: string;
    goalAmount: number;
    startDate: string;
    endDate?: string;
    status?: Campaign['status'];
}

export interface UpdateCampaignStatusData {
    status: Campaign['status'];
}

export async function getCampaigns(params?: GetCampaignsParams): Promise<PaginatedResponse<Campaign>> {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const qs = queryParams.toString();
    const endpoint = `/admin/campaigns${qs ? `?${qs}` : ''}`;

    const response = await get<ApiResponse<PaginatedResponse<Campaign>>>(endpoint);
    return response.data;
}

export async function getCampaignById(id: string): Promise<Campaign> {
    const response = await get<ApiResponse<Campaign>>(`/admin/campaigns/${id}`);
    return response.data;
}

export async function createCampaign(data: CreateCampaignData): Promise<Campaign> {
    const response = await post<ApiResponse<Campaign>>('/admin/campaigns', data);
    return response.data;
}

export async function updateCampaign(id: string, data: UpdateCampaignData): Promise<Campaign> {
    const response = await put<ApiResponse<Campaign>>(`/admin/campaigns/${id}`, data);
    return response.data;
}

export async function updateCampaignStatus(id: string, status: Campaign['status']): Promise<Campaign> {
    const response = await patch<ApiResponse<Campaign>>(`/admin/campaigns/${id}/status`, { status });
    return response.data;
}

/** End a live campaign now. It stops taking gifts and shows as Ended, with the thank-you if given. */
export async function endCampaign(id: string, thankYouMessage?: string): Promise<Campaign> {
    const response = await patch<ApiResponse<Campaign>>(`/admin/campaigns/${id}/status`, { status: 'cancelled', thankYouMessage });
    return response.data;
}

export type CampaignCounts = Record<'all' | CampaignFilter, number>;

export async function getCampaignCounts(search?: string): Promise<CampaignCounts> {
    const qs = search ? `?search=${encodeURIComponent(search)}` : '';
    const response = await get<ApiResponse<CampaignCounts>>(`/admin/campaigns/counts${qs}`);
    return response.data;
}

export interface DonationsReport {
    content: Donation[];
    count: number;
    total: number;
    timeZone: string;
}

/** Successful donations completed between two days (inclusive, masjid time). */
export async function getDonationsReport(params: { from: string; to: string; campaignId?: string; includeNames: boolean }): Promise<DonationsReport> {
    const q = new URLSearchParams({ from: params.from, to: params.to, includeNames: String(params.includeNames) });
    if (params.campaignId) q.append('campaignId', params.campaignId);
    const response = await get<ApiResponse<DonationsReport>>(`/admin/campaigns/donations/report?${q}`);
    return response.data;
}

export async function deleteCampaign(id: string): Promise<void> {
    await del<ApiResponse<void>>(`/admin/campaigns/${id}`);
}

export interface CampaignStats {
    activeCampaigns: number;
    totalDonors: number;
    raisedThisMonth: number;
    totalRaised: number;
    raisedLastMonth?: number;
    donationCount?: number;
    liveCampaigns?: number;
    endingThisMonth?: number;
    /** Donations this calendar month (a donor who gives twice counts twice). */
    donorsThisMonth?: number;
    donorsLastMonth?: number;
}

export async function getCampaignStats(): Promise<CampaignStats> {
    const response = await get<ApiResponse<CampaignStats>>('/admin/campaigns/stats');
    return response.data;
}

export async function getCampaignDonations(id: string, params?: { page?: number; size?: number; search?: string }): Promise<PaginatedResponse<Donation>> {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const qs = queryParams.toString();
    const endpoint = `/admin/campaigns/${id}/donations${qs ? `?${qs}` : ''}`;

    const response = await get<ApiResponse<PaginatedResponse<Donation>>>(endpoint);
    return response.data;
}
