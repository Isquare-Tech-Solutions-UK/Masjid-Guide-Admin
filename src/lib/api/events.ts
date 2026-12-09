import { get, post, put, patch, del, postFormData, putFormData } from './client';
import type { Event } from '@/types';
import type { ApiResponse } from '@/types/api';

// For paginated responses
export interface PaginatedResponse<T> {
    content: T[];
    pagination: {
        page: number;
        size: number;
        totalElements: number;
        totalPages: number;
        hasNext: boolean;
        hasPrevious: boolean;
    };
}

// Request parameters
export interface GetEventsParams {
    status?: 'draft' | 'published' | 'cancelled' | 'completed';
    upcoming?: boolean;
    past?: boolean;
    startDate?: string;
    endDate?: string;
    search?: string;
    /** List a repeating event once, by its next occurrence that matches the filters. */
    collapseSeries?: boolean;
    page?: number;
    size?: number;
}

/**
 * Fetch events for admin with optional filters and pagination
 */
export async function getEvents(params?: GetEventsParams): Promise<PaginatedResponse<Event>> {
    const queryParams = new URLSearchParams();
    
    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const qs = queryParams.toString();
    const endpoint = `/admin/events${qs ? `?${qs}` : ''}`;
    
    const response = await get<ApiResponse<PaginatedResponse<Event>>>(endpoint);
    return response.data;
}

/**
 * Create a new event
 * Uses FormData to handle image uploads
 */
export async function createEvent(formData: FormData): Promise<Event> {
    const response = await postFormData<ApiResponse<Event>>('/admin/events', formData);
    return response.data;
}

/**
 * Update an existing event
 * Uses FormData to handle potential image updates
 */
export async function updateEvent(id: string, formData: FormData): Promise<Event> {
    const response = await putFormData<ApiResponse<Event>>(`/admin/events/${id}`, formData);
    return response.data;
}

/**
 * Change status of an event (e.g. 'published', 'cancelled', 'draft', 'completed')
 */
export async function changeEventStatus(id: string, status: string): Promise<Event> {
    const response = await patch<ApiResponse<Event>>(`/admin/events/${id}/status`, { status });
    return response.data;
}

export type EventCounts = Record<'all' | 'draft' | 'published' | 'completed' | 'cancelled', number>;

/** Counts for the filter tabs, with the same search as the list. */
/** Filter tab counts; a repeating event counts once in each status, as the grouped list shows it. */
export async function getEventCounts(search?: string): Promise<EventCounts> {
    const q = new URLSearchParams({ collapseSeries: 'true' });
    if (search) q.set('search', search);
    const response = await get<ApiResponse<EventCounts>>(`/admin/events/counts?${q}`);
    return response.data;
}

export async function getEvent(id: string): Promise<Event> {
    const response = await get<ApiResponse<Event>>(`/admin/events/${id}`);
    return response.data;
}

export interface CancelEventOptions {
    reason?: string;
    notifyMembers?: boolean;
    andFollowing?: boolean;
}

/** Cancel an event: it stays visible as cancelled, with an optional reason and one push. */
export async function cancelEvent(id: string, options: CancelEventOptions = {}): Promise<Event> {
    const response = await post<ApiResponse<Event>>(`/admin/events/${id}/cancel`, options);
    return response.data;
}

/** Delete an event (a draft). With andFollowing, later dates of its series go too. */
export async function deleteEvent(id: string, andFollowing = false): Promise<void> {
    await del<void>(`/admin/events/${id}${andFollowing ? '?andFollowing=true' : ''}`);
}

/** The masjid's event types (My Masjid → Quick settings → Event types). */
export async function getEventTypes(): Promise<string[]> {
    const response = await get<ApiResponse<{ types: string[] }>>('/admin/settings/event-types');
    return response.data.types;
}

/** Add one type; fails at the 10-type limit. Returns the new list. */
export async function addEventType(name: string): Promise<string[]> {
    const response = await post<ApiResponse<{ types: string[] }>>('/admin/settings/event-types', { name });
    return response.data.types;
}

export async function saveEventTypes(types: string[]): Promise<string[]> {
    const response = await put<ApiResponse<{ types: string[] }>>('/admin/settings/event-types', { types });
    return response.data.types;
}
