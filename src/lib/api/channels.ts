import { get, post, put } from './client';
import type { ApiResponse } from '@/types/api';
import type { AppSettingsRequest, ChannelsOverview, ShareSettingsRequest, WebsiteSettingsRequest } from '@/types/channels';

export async function getChannels(): Promise<ChannelsOverview> {
    return (await get<ApiResponse<ChannelsOverview>>('/admin/channels')).data;
}

/** PUT /admin/channels/app: the app's name (up to 30 characters) and brand colour. */
export async function updateAppSettings(data: AppSettingsRequest): Promise<ChannelsOverview> {
    return (await put<ApiResponse<ChannelsOverview>>('/admin/channels/app', data)).data;
}

/** PUT /admin/channels/app/share: store links (checked by the server) and the default message. */
export async function updateShareSettings(data: ShareSettingsRequest): Promise<ChannelsOverview> {
    return (await put<ApiResponse<ChannelsOverview>>('/admin/channels/app/share', data)).data;
}

/** PUT /admin/channels/website: the look (one of the ten) and what shows. Either may be left out. */
export async function updateWebsiteSettings(data: WebsiteSettingsRequest): Promise<ChannelsOverview> {
    return (await put<ApiResponse<ChannelsOverview>>('/admin/channels/website', data)).data;
}

/** POST /admin/channels/website/on or /off. Switching off keeps the look, sections and address. */
export async function switchWebsite(on: boolean): Promise<ChannelsOverview> {
    return (await post<ApiResponse<ChannelsOverview>>(`/admin/channels/website/${on ? 'on' : 'off'}`, {})).data;
}
