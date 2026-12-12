import { get, post, put, patch, del } from './client';
import type { Announcement } from '@/types';
import type { ApiResponse } from '@/types/api';
import type { PaginatedResponse } from './events';

// Request parameters
export interface GetAnnouncementsParams {
    status?: 'draft' | 'scheduled' | 'sent';
    startDate?: string;
    endDate?: string;
    search?: string;
    page?: number;
    size?: number;
}

export interface CreateAnnouncementData {
    title: string;
    message: string;
    scheduledAt?: string;
    status: 'draft' | 'scheduled' | 'sent';
    link?: string;
    important?: boolean;
    showOnApp?: boolean;
    showOnWebsite?: boolean;
    showOnTv?: boolean;
}

export interface UpdateAnnouncementData {
    title?: string;
    message?: string;
    scheduledAt?: string;
    /** 'sent' sends a draft or scheduled one now. */
    status?: 'draft' | 'scheduled' | 'sent';
    /** Empty clears it. */
    link?: string;
    important?: boolean;
    showOnApp?: boolean;
    showOnWebsite?: boolean;
    showOnTv?: boolean;
}

export type AnnouncementCounts = Record<'all' | 'draft' | 'scheduled' | 'sent', number>;

export async function getAnnouncementCounts(search?: string): Promise<AnnouncementCounts> {
    const qs = search ? `?search=${encodeURIComponent(search)}` : '';
    const response = await get<ApiResponse<AnnouncementCounts>>(`/admin/announcements/counts${qs}`);
    return response.data;
}

/** Take one off the website and TV (or back on, to undo). The app keeps it; no push. */
export async function setAnnouncementWebsiteAndTv(id: string, show: { showOnWebsite?: boolean; showOnTv?: boolean }): Promise<Announcement> {
    const response = await patch<ApiResponse<Announcement>>(`/admin/announcements/${id}/channels`, show);
    return response.data;
}

/**
 * Fetch announcements for admin with optional filters and pagination
 */
export async function getAnnouncements(params?: GetAnnouncementsParams): Promise<PaginatedResponse<Announcement>> {
    const queryParams = new URLSearchParams();
    
    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const qs = queryParams.toString();
    const endpoint = `/admin/announcements${qs ? `?${qs}` : ''}`;
    
    const response = await get<ApiResponse<PaginatedResponse<Announcement>>>(endpoint);
    return response.data;
}

/**
 * Create a new announcement
 */
export async function createAnnouncement(data: CreateAnnouncementData): Promise<Announcement> {
    const response = await post<ApiResponse<Announcement>>('/admin/announcements', data);
    return response.data;
}

/**
 * Update an existing announcement
 */
export async function updateAnnouncement(id: string, data: UpdateAnnouncementData): Promise<Announcement> {
    const response = await put<ApiResponse<Announcement>>(`/admin/announcements/${id}`, data);
    return response.data;
}

/**
 * Change the status of an announcement
 */
export async function changeAnnouncementStatus(id: string, status: string): Promise<Announcement> {
    const response = await patch<ApiResponse<Announcement>>(`/admin/announcements/${id}/status`, { status });
    return response.data;
}

/**
 * Delete an unsent announcement
 */
export async function deleteAnnouncement(id: string): Promise<void> {
    await del<void>(`/admin/announcements/${id}`);
}
