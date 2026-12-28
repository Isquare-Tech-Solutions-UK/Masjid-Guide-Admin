import { get } from './client';
import type { ApiResponse } from '@/types/api';

/** The shared live demo login on masjidguide.com (GET /public/demo/live). */
export interface LiveDemo {
    enabled: boolean;
    email?: string;
    nextResetAt?: string;
}

export async function getLiveDemo(): Promise<LiveDemo> {
    return (await get<ApiResponse<LiveDemo>>('/public/demo/live')).data;
}
