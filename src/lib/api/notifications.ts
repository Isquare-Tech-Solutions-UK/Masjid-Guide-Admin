import { get, post } from './client';
import type { ApiResponse } from '@/types/api';

export type AdminNotificationKind = 'donation_failed' | 'campaign_milestone' | 'reminder_sent' | 'prayer_times_missing' | string;

export interface AdminNotification {
  id: string;
  kind: AdminNotificationKind;
  title: string;
  body: string | null;
  /** The campaign, donation or event it is about. */
  refId: string | null;
  createdAt: string;
  unread: boolean;
  /** What the row's button does, e.g. upload_prayer_times. */
  action: string | null;
}

export interface AdminNotifications {
  items: AdminNotification[];
  unread: number;
}

/** The last 30 days, newest first. */
export async function getAdminNotifications(): Promise<AdminNotifications> {
  return (await get<ApiResponse<AdminNotifications>>('/admin/notifications')).data;
}

/** For this admin only; other admins keep their own unread dots. */
export async function markAllNotificationsRead(): Promise<AdminNotifications> {
  return (await post<ApiResponse<AdminNotifications>>('/admin/notifications/read-all')).data;
}
