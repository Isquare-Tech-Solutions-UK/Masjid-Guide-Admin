'use client';

import MaskIcon from './MaskIcon';

/*
 * Legacy icon names, now drawn from the Figma icon set (🧩 Components → A · Icons):
 * Iconsax line icons, 1.5 px at 24, coloured by the text colour.
 */

interface IconProps {
  className?: string;
  size?: number;
}

export const UserIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/user.svg" size={size} className={className} />
);

export const DashboardIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/element-3.svg" size={size} className={className} />
);

export const PrayerIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/islamic/salah.svg" size={size} className={className} />
);

export const MegaphoneIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/notification-bing.svg" size={size} className={className} />
);

export const CampaignIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/islamic/charity.svg" size={size} className={className} />
);

export const SettingsIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/setting-2.svg" size={size} className={className} />
);

export const BellIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/notification.svg" size={size} className={className} />
);

export const ChevronDownIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/ui/chevron-down.svg" size={size} className={className} />
);

export const ChevronLeftIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/ui/chevron-left.svg" size={size} className={className} />
);

export const ChevronRightIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/ui/chevron-right.svg" size={size} className={className} />
);

export const ArrowUpRightIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/export.svg" size={size} className={className} />
);

export const CalendarIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/calendar.svg" size={size} className={className} />
);

export const ClockIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/clock.svg" size={size} className={className} />
);

export const PlusIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/ui/plus.svg" size={size} className={className} />
);

export const EditIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/edit.svg" size={size} className={className} />
);

export const EyeIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/eye.svg" size={size} className={className} />
);

export const ListIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/menu.svg" size={size} className={className} />
);

// Grid view icon matching Figma content switcher (active state)
export const GridViewIcon = ({ className = '', size = 18 }: IconProps) => (
  <MaskIcon src="/icons/line/element-3.svg" size={size} className={className} />
);

// Calendar view icon matching Figma content switcher
export const CalendarViewIcon = ({ className = '', size = 18 }: IconProps) => (
  <MaskIcon src="/icons/line/calendar.svg" size={size} className={className} />
);

export const FilterIcon = ({ className = '', size = 20 }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);
export const CloseIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/ui/close.svg" size={size} className={className} />
);

export const UploadIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/document-upload.svg" size={size} className={className} />
);

export const StopCircleIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/stop.svg" size={size} className={className} />
);

export const TrashIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/trash.svg" size={size} className={className} />
);

export const ActivityPulseIcon = ({ className = '', size = 20 }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </svg>
);

export const UsersIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/people.svg" size={size} className={className} />
);

export const PoundIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/wallet-2.svg" size={size} className={className} />
);

export const StarIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/star.svg" size={size} className={className} />
);

export const SearchIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/search-normal.svg" size={size} className={className} />
);

export const SendIcon = ({ className = '', size = 20 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

export const InfoIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/info-circle.svg" size={size} className={className} />
);

export const DownloadIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/document-download.svg" size={size} className={className} />
);

export const MapPinIcon = ({ className = '', size = 20 }: IconProps) => (
  <MaskIcon src="/icons/line/location.svg" size={size} className={className} />
);


