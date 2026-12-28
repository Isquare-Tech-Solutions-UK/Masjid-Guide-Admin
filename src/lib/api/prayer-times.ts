import { get, post, put, del, postFormData, downloadFile } from '@/lib/api/client';
import type { ApiResponse } from '@/types/api';
import type {
    PrayerTimeResponse,
    PrayerTimesListResponse,
    CreatePrayerTimeRequest,
    UpdatePrayerTimeRequest,
    BulkPrayerTimeRequest,
    BulkPrayerTimeResult,
    JumuahTimeEntry,
    TimetableImportResult,
} from '@/types/prayer-times';

// ============================================
// Prayer Times API Service
// ============================================

const BASE = '/admin/prayer-times';

/**
 * Get paginated prayer times with optional date range filter
 */
export async function getPrayerTimes(params?: {
    startDate?: string;
    endDate?: string;
    page?: number;
    size?: number;
}): Promise<PrayerTimesListResponse> {
    const query = new URLSearchParams();
    if (params?.startDate) query.set('startDate', params.startDate);
    if (params?.endDate) query.set('endDate', params.endDate);
    if (params?.page !== undefined) query.set('page', String(params.page));
    if (params?.size !== undefined) query.set('size', String(params.size));

    const queryStr = query.toString();
    const url = queryStr ? `${BASE}?${queryStr}` : BASE;

    const response = await get<ApiResponse<PrayerTimesListResponse>>(url);
    return response.data;
}

/**
 * Get a single prayer time by ID
 */
export async function getPrayerTimeById(id: string): Promise<PrayerTimeResponse> {
    const response = await get<ApiResponse<PrayerTimeResponse>>(`${BASE}/${id}`);
    return response.data;
}

/**
 * Create a new prayer time entry
 */
export async function createPrayerTime(data: CreatePrayerTimeRequest): Promise<PrayerTimeResponse> {
    const response = await post<ApiResponse<PrayerTimeResponse>>(BASE, data);
    return response.data;
}

/**
 * Bulk create or update prayer times
 */
export async function bulkCreatePrayerTimes(data: BulkPrayerTimeRequest): Promise<BulkPrayerTimeResult> {
    const response = await post<ApiResponse<BulkPrayerTimeResult>>(`${BASE}/bulk`, data);
    return response.data;
}

/**
 * Update an existing prayer time
 */
export async function updatePrayerTime(id: string, data: UpdatePrayerTimeRequest): Promise<PrayerTimeResponse> {
    const response = await put<ApiResponse<PrayerTimeResponse>>(`${BASE}/${id}`, data);
    return response.data;
}

/**
 * Delete a prayer time entry
 */
export async function deletePrayerTime(id: string): Promise<void> {
    await del(`${BASE}/${id}`);
}

// ============================================
// Usual Jumu'ah times
// ============================================

/**
 * The masjid's usual Jumu'ah times, used for Fridays without their own.
 */
export async function getStandingJumuah(): Promise<JumuahTimeEntry[]> {
    const response = await get<ApiResponse<{ slots: JumuahTimeEntry[] | null }>>('/admin/settings/jumuah');
    return response.data.slots ?? [];
}

/**
 * Replace the usual Jumu'ah times; an empty list clears them.
 */
export async function setStandingJumuah(slots: JumuahTimeEntry[]): Promise<JumuahTimeEntry[]> {
    const response = await put<ApiResponse<{ slots: JumuahTimeEntry[] | null }>>('/admin/settings/jumuah', { slots });
    return response.data.slots ?? [];
}

// ============================================
// Timetable CSV import
// ============================================

/**
 * Download the CSV template: the column names and one example day.
 */
export function downloadTimetableTemplate(): Promise<void> {
    return downloadFile(`${BASE}/import/template`, 'prayer-timetable-template.csv');
}

function timetableForm(file: File): FormData {
    const form = new FormData();
    form.append('file', file);
    return form;
}

/**
 * Check a filled-in timetable without saving: problems by row and what would change.
 */
export async function previewTimetable(file: File): Promise<TimetableImportResult> {
    const response = await postFormData<ApiResponse<TimetableImportResult>>(`${BASE}/import/preview`, timetableForm(file));
    return response.data;
}

/**
 * Save every day in the timetable, overwriting days already saved. If the file
 * has any problem nothing is saved and this throws an ApiError whose
 * details.problems lists them, unless skipInvalid is set: then the rows with
 * problems are left out and the rest are saved.
 */
export async function importTimetable(file: File, skipInvalid = false): Promise<TimetableImportResult> {
    const url = skipInvalid ? `${BASE}/import?skipInvalid=true` : `${BASE}/import`;
    const response = await postFormData<ApiResponse<TimetableImportResult>>(url, timetableForm(file));
    return response.data;
}
