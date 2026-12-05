import Image from 'next/image';

interface MasjidGuideLogoProps {
  /** Rendered height in px. The lockup must not go below 24 px (brand rules). */
  height?: number;
  /** "light" for white, cream or sand backgrounds; "dark" on teal or photos. */
  variant?: 'light' | 'dark';
  className?: string;
  priority?: boolean;
}

// Lockup is 847 x 160 (Figma: Brand · Masjid Guide identity → 09 Export kit).
const LOCKUP_RATIO = 847 / 160;

/**
 * The Masjid Guide horizontal lockup. Use it only where Masjid Guide itself is
 * speaking (sign-in, password and staff screens, splash); once an admin is
 * signed in, the masjid's own name/logo leads.
 */
export default function MasjidGuideLogo({ height = 32, variant = 'light', className, priority }: MasjidGuideLogoProps) {
  const h = Math.max(24, height);
  return (
    <Image
      src={`/brand/masjid-guide-lockup-${variant}.svg`}
      alt="Masjid Guide"
      width={Math.round(h * LOCKUP_RATIO)}
      height={h}
      className={className}
      priority={priority}
      unoptimized
    />
  );
}
