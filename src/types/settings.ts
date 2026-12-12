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

// Matches backend StripeSettingsResponse (MG-223). The masjid's Stripe account
// is connected with Stripe Connect: no keys are stored or returned.
export interface StripeSettingsResponse {
    /** Donations can be taken: an account is connected (or legacy keys are still saved). */
    connected: boolean;
    /** connect (Stripe Connect), keys (pasted before Connect: reconnect needed) or null. */
    method: 'connect' | 'keys' | null;
    accountId: string | null;
    /** The account's business name in Stripe. */
    accountName: string | null;
    /** False while Stripe still needs details from the masjid before it can take payments. */
    chargesEnabled: boolean;
    keyMode: 'test' | 'live' | null;
    /** Keys from before Stripe Connect are saved: an owner should connect with Stripe. */
    reconnectNeeded: boolean;
    /** Connect is switched on for this server. */
    connectAvailable: boolean;
    /** The signed-in admin is an owner and may connect or disconnect. */
    canManage: boolean;
    keysUpdatedAt: string | null;     // ISO timestamp
    /** Name of the admin who last connected or disconnected Stripe. */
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
