/** GET /admin/quick-settings: event types and campaign categories, with how often each is used. */
export interface QuickEventType {
  name: string;
  on: boolean;
  /** Events of this type still to come; a type with any can't be switched off. */
  upcomingEvents: number;
}

export interface QuickCategory {
  name: string;
  on: boolean;
  /** Campaigns in this category (not cancelled). */
  campaigns: number;
  /** Active or paused; a category with any can't be switched off. */
  liveCampaigns: number;
}

export interface QuickSettings {
  eventTypes: QuickEventType[];
  maxEventTypes: number;
  categories: QuickCategory[];
  maxCategories: number;
}

/** Rename (newName) and/or switch on or off (on). */
export interface QuickChange {
  name: string;
  newName?: string;
  on?: boolean;
}
