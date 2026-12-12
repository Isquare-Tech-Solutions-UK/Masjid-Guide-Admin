/** GET /admin/channels: the App, website & TV hub, from real data. */
export type AppStatus = 'not_started' | 'in_review' | 'live';

export interface ChannelsApp {
  name: string;
  /** One of BRAND_COLOURS, lower case. */
  brandColour: string;
  status: AppStatus;
  /** The app's latest version in the stores, e.g. "2.0.0"; null until the server sends it. */
  version?: string | null;
  /** Phones with the app that registered for notifications. */
  installs: number;
  appStoreUrl: string | null;
  playStoreUrl: string | null;
  shareMessage: string;
  /** One link that opens the right store for the phone: the QR code and the message use it. */
  shareLink: string;
}

export interface ChannelsWebsite {
  enabled: boolean;
  /** e.g. abubakar.masjidguide.com */
  address: string;
  look: string;
  sections: WebsiteSections;
  /** When it was last switched on (kept after it is switched off). */
  publishedAt: string | null;
  publishedBy: string | null;
}

/** The parts of the website that show. */
export interface WebsiteSections {
  prayerTimes: boolean;
  events: boolean;
  announcements: boolean;
  donate: boolean;
  about: boolean;
}

export interface WebsiteSettingsRequest {
  look?: string;
  sections?: WebsiteSections;
}

export interface TvScreen {
  id: string;
  name: string;
  pairedAt: string;
  lastSeenAt: string | null;
  online: boolean;
  /** What the TV shows: 'classic' (times with the info panel) or 'big' (big times only). */
  layout?: TvLayout;
}

export type TvLayout = 'classic' | 'big';

export interface ChannelsOverview {
  /** The masjid's plan: free, starter or pro (an older server leaves it out, which counts as free). */
  plan?: string;
  /** Which products the masjid has (the console's flags); an older server leaves it out. */
  products?: { app: boolean; pages: boolean; screens: boolean };
  /** The set-up steps 1–4 with their labels, shared with the MG Console (MG-218, B11). */
  setupSteps?: { key: string; step: number; label: string; optional: boolean }[];
  app: ChannelsApp;
  website: ChannelsWebsite;
  tv: { theme: string; screens: TvScreen[] };
}

export interface AppSettingsRequest {
  appName: string;
  brandColour: string;
}

export interface ShareSettingsRequest {
  appStoreUrl: string | null;
  playStoreUrl: string | null;
  shareMessage: string | null;
}

/** GET /admin/tv: Masjid TV settings. */
export interface TvDisplay {
  showAnnouncements: boolean;
  showEvents: boolean;
  showCampaign: boolean;
  jumuahMode: boolean;
}

export interface TvEmergency {
  message: string;
  startedAt: string;
  /** null = until an admin stops it */
  until: string | null;
  startedBy: string | null;
}

export interface TvOverview {
  theme: string;
  display: TvDisplay;
  screens: TvScreen[];
  emergency: TvEmergency | null;
}
