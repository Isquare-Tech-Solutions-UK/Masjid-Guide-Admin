import { post } from './client';
import type { ApiResponse, MasjidRef } from '@/types/api';

/**
 * Links the TV showing this code to the signed-in admin's masjid. The TV shows
 * the code on its pairing screen; spaces, dots and lower case are fine.
 */
export function pairTvApi(code: string) {
    return post<ApiResponse<MasjidRef>>('/admin/tv/pair', { code });
}
