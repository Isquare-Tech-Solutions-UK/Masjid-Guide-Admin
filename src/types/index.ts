// Prayer Types
export interface PrayerTime {
  name: string;
  time: string;
  athanTime: string;
  isActive?: boolean;
}

// Event Types
export interface EventRepeat {
  seriesId: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  interval: number;
  /** Weekly: MON, TUE, … */
  days?: string[] | null;
  /** Monthly: 'date' (the 15th) or 'weekday' (the 2nd Friday). */
  monthlyBy?: 'date' | 'weekday' | null;
  until?: string | null;
  count?: number | null;
}

export interface Event {
  id: string;
  title: string;
  speaker?: string;
  date: string; // Backend returns ISO-8601 string (e.g., "2025-02-15T18:00:00")
  endDate?: string | null; // Same format as date; null for events without an end time
  link?: string;
  images?: string[];
  description: string;
  venue: string; // Backend uses 'venue', UI sometimes mapped it to 'location'
  status: 'draft' | 'published' | 'cancelled' | 'completed' | 'sent' | 'past'; // Extended to include Figma UI statuses + Backend statuses
  notificationSent?: boolean;
  notificationSentAt?: string;
  createdBy?: string;
  publishedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  showOnApp?: boolean | null;
  showOnWebsite?: boolean | null;
  showOnTv?: boolean | null;
  cancelledAt?: string | null;
  cancelReason?: string | null;
  repeat?: EventRepeat | null;
  /** Event type, e.g. "Talk". */
  type?: string | null;
  /** Admin responses only. */
  createdByName?: string | null;
  cancelledByName?: string | null;

  // UI Specific helper fields (not always from backend)
  category?: string; 
  isoDate?: string; // Raw backend date, kept when `date` is overwritten with a display string
  startTime?: string;
  endTime?: string;
  location?: string; // Legacy UI mapping
}

// Announcement Types
export interface Announcement {
  id: string;
  title: string;
  message: string; // Backend uses 'message'
  scheduledAt?: string; // ISO-8601 string
  status: 'draft' | 'scheduled' | 'sent';
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  showOnApp?: boolean | null;
  showOnWebsite?: boolean | null;
  showOnTv?: boolean | null;
  important?: boolean;
  link?: string | null;
  sentAt?: string | null;
  notificationSent?: boolean;
  /** Admin only: phones with the app when the push went out. */
  recipientCount?: number | null;
  createdByName?: string | null;
  sentByName?: string | null;
  /** App installs that opened it. */
  readCount?: number | null;

  // UI Specific helper fields
  description?: string; // Legacy UI mapping
  date?: string;
  time?: string;
}

// Campaign Types
export interface Campaign {
  id: string;
  title: string;
  description?: string;
  category: string;
  goalAmount: number;
  raisedAmount: number;
  /** Raised as a whole % of the goal, rounded down and capped at 100: the one figure to show (MG-218). */
  percentRaised?: number | null;
  donorCount?: number;
  startDate: string;
  endDate?: string;
  status: 'draft' | 'active' | 'paused' | 'completed' | 'cancelled';
  createdBy?: { id: string; name: string; email: string };
  createdAt?: string;
  updatedAt?: string;
  publishedAt?: string;
  endedAt?: string;
  showOnApp?: boolean;
  showOnWebsite?: boolean;
  showOnTv?: boolean;
  /** Stop taking gifts once the goal is reached. */
  closeOnGoal?: boolean;
  /** Amount buttons in the app, whole pounds. */
  suggestedAmounts?: number[];
  showRecentDonors?: boolean;
  /** Shown on the campaign in the app after it ends. */
  thankYouMessage?: string | null;
  /** Share of gifts whose donor covered the fee, 0-100. */
  feeCoveredPercent?: number | null;
}

// Donation Types
export interface Donation {
  id: string;
  campaignId: string;
  campaignTitle?: string;
  donorName?: string;
  isAnonymous: boolean;
  coverFee: boolean;
  amount: number;
  processingFee?: number;
  totalCharged?: number;
  currency?: string;
  paymentMethod?: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  receiptSent?: boolean;
  receiptSentAt?: string;
  createdAt?: string;
  completedAt?: string;
}

// Navigation Types
export interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  isActive?: boolean;
}

// User Types
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'admin' | 'super_admin';
}

// Login Form Types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface LoginFormErrors {
  email?: string;
  password?: string;
  general?: string;
}
