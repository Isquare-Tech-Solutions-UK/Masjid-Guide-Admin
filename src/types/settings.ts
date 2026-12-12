// ============================================
// Settings Types — matches backend DTOs
// ============================================

export interface MasjidAddress {
    line1: string | null;
    line2: string | null;
    city: string | null;
    postcode: string | null;
    country: string | null;
}

export interface MasjidContact {
    phone: string | null;
    email: string | null;
    website: string | null;
}

export interface MasjidLocation {
    latitude: number | null;
    longitude: number | null;
}

export interface MasjidCapacity {
    mens: number | null;
    womens: number | null;
}

export interface MasjidServices {
    marriageService: boolean;
    hallRental: boolean;
    iftarProgram: boolean;
    counseling: boolean;
    newMuslimSupport: boolean;
    funeralService: boolean;
    hifzClasses?: boolean;
    /** Services the masjid added itself. */
    other?: string[];
}

export interface MasjidFacilities {
    parking: boolean;
    womensArea: boolean;
    shoeRacks: boolean;
    wuduFacilities: boolean;
    washroom: boolean;
    stepFreeAccess?: boolean;
    library?: boolean;
    /** Facilities the masjid added itself. */
    other?: string[];
}

export interface MasjidPayment {
    bankAccountName: string | null;
    bankName: string | null;
    bankAccountNumber: string | null;
    bankSortCode: string | null;
}

// Matches backend StripeSettingsResponse (MG-226). The masjid's own Stripe keys:
// the secret key and webhook signing secret are write-only and never returned.
export interface StripeSettingsResponse {
    /** Donations can be taken: keys are saved (or a Stripe Connect account is connected). */
    connected: boolean;
    /** keys (the masjid's own keys), connect (Stripe Connect, from before MG-226) or null. */
    method?: 'keys' | 'connect' | null;
    /** Stripe Connect only: the connected account's name in Stripe. */
    accountName?: string | null;
    keyMode: 'test' | 'live' | null;
    publishableKey: string | null;    // public — safe to display
    webhookConfigured: boolean;
    /** Last four characters of the saved secret key and signing secret, to show them masked. */
    secretKeyLast4?: string | null;
    webhookSecretLast4?: string | null;
    /** The address to add in Stripe → Developers → Webhooks, and the events to send to it. */
    webhookUrl?: string;
    webhookEvents?: string[];
    /** The signed-in admin is an owner and may add, update or remove the keys. */
    canManage?: boolean;
    keysUpdatedAt: string | null;     // ISO timestamp
    /** Name of the admin who last saved or removed the keys. */
    keysUpdatedBy?: string | null;
}

/** Masjid-wide donation options (Donations & bank). */
export interface DonationOptions {
    coverFee: boolean;
    anonymous: boolean;
    recentDonors: boolean;
    /** Read only: the card fee checkout charges, as a fraction (0.015) and in pounds (0.2). */
    feePercent?: number;
    feeFixed?: number;
}

// Backwards-compatible alias so existing imports keep working.
export type StripeStatus = StripeSettingsResponse;

// Payload for PUT /admin/settings/stripe/keys (owners only)
export interface StripeKeysUpdateRequest {
    publishableKey: string;
    /** Empty keeps the saved key. */
    secretKey?: string;
    webhookSecret?: string;
}

export interface MasjidSettingsResponse {
    id: string;
    name: string;
    organisation?: string | null;
    about: string | null;
    /** Registered charity number (from the MG Console set-up). */
    charityNumber?: string | null;
    logoUrl?: string | null;
    address: MasjidAddress;
    contact: MasjidContact;
    location: MasjidLocation;
    capacity: MasjidCapacity;
    services: MasjidServices;
    facilities: MasjidFacilities;
    payment: MasjidPayment;
    stripe: StripeStatus;
    createdAt: string;
    updatedAt: string;
}

export interface UpdateMasjidSettingsRequest {
    name: string;
    organisation?: string | null;
    about?: string | null;
    /** Left out keeps the saved number; '' clears it. */
    charityNumber?: string;
    address?: MasjidAddress;
    contact?: MasjidContact;
    location?: MasjidLocation;
    capacity?: MasjidCapacity;
    services?: MasjidServices;
    facilities?: MasjidFacilities;
}

export interface UpdatePaymentSettingsRequest {
    bankAccountName: string | null;
    bankName: string | null;
    bankAccountNumber: string | null;
    bankSortCode: string | null;
}
