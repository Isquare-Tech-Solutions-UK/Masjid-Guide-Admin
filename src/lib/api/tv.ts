import { del, get, patch, post, put } from './client';
import type { ApiResponse, MasjidRef } from '@/types/api';
import type { TvDisplay, TvLayout, TvOverview } from '@/types/channels';

/**
 * Links the TV showing this code to the signed-in admin's masjid. The TV shows
 * the code on its pairing screen; spaces, dots and lower case are fine.
 * The screen is called {@code name} in the list ("Screen N" when left out).
 */
export function pairTvApi(code: string, name?: string) {
    return post<ApiResponse<MasjidRef>>('/admin/tv/pair', name ? { code, name } : { code });
}

export async function getTv(): Promise<TvOverview> {
    return (await get<ApiResponse<TvOverview>>('/admin/tv')).data;
}

export async function updateTvDisplay(display: TvDisplay): Promise<TvOverview> {
    return (await put<ApiResponse<TvOverview>>('/admin/tv/display', display)).data;
}

export async function updateTvTheme(theme: string): Promise<TvOverview> {
    return (await put<ApiResponse<TvOverview>>('/admin/tv/theme', { theme })).data;
}

/** Changes a screen's name, its layout, or both; the TV picks it up within 10 seconds. */
export async function updateScreen(id: string, changes: { name?: string; layout?: TvLayout }): Promise<TvOverview> {
    return (await patch<ApiResponse<TvOverview>>(`/admin/tv/screens/${id}`, changes)).data;
}

/** The TV shows a pairing code again at its next check-in. */
export async function removeScreen(id: string): Promise<TvOverview> {
    return (await del<ApiResponse<TvOverview>>(`/admin/tv/screens/${id}`)).data;
}

/** minutes: 15, 30, 60, 120 or 240; null shows it until stopped. */
export async function startEmergency(message: string, minutes: number | null, notifyApp: boolean): Promise<TvOverview> {
    return (await post<ApiResponse<TvOverview>>('/admin/tv/emergency', { message, minutes, notifyApp })).data;
}

export async function stopEmergency(): Promise<TvOverview> {
    return (await del<ApiResponse<TvOverview>>('/admin/tv/emergency')).data;
}
