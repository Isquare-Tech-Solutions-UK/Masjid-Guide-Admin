import { get, patch, post } from './client';
import type { ApiResponse } from '@/types/api';
import type { QuickChange, QuickSettings } from '@/types/quick-settings';

export async function getQuickSettings(): Promise<QuickSettings> {
    return (await get<ApiResponse<QuickSettings>>('/admin/quick-settings')).data;
}

export async function addEventType(name: string): Promise<QuickSettings> {
    return (await post<ApiResponse<QuickSettings>>('/admin/quick-settings/event-types', { name })).data;
}

/** Rename an event type (on every event) or switch it on or off. */
export async function changeEventType(change: QuickChange): Promise<QuickSettings> {
    return (await patch<ApiResponse<QuickSettings>>('/admin/quick-settings/event-types', change)).data;
}

export async function addCategory(name: string): Promise<QuickSettings> {
    return (await post<ApiResponse<QuickSettings>>('/admin/quick-settings/categories', { name })).data;
}

/** Rename a campaign category (on every campaign) or switch it on or off. */
export async function changeCategory(change: QuickChange): Promise<QuickSettings> {
    return (await patch<ApiResponse<QuickSettings>>('/admin/quick-settings/categories', change)).data;
}
