/** The app's icon tile (Figma "App Logo"): the masjid's logo, or the mosque glyph on the brand colour. */
export default function AppIcon({ colour, logoUrl, size = 64 }: { colour: string; logoUrl?: string | null; size?: number }) {
  const radius = size >= 64 ? 20 : 12.5;
  if (logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={logoUrl} alt="" width={size} height={size} className="shrink-0 object-cover" style={{ borderRadius: radius }} />
    );
  }
  return (
    <span
      className="shrink-0 flex items-center justify-center transition-colors"
      style={{ width: size, height: size, borderRadius: radius, backgroundColor: colour }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/nav/mosque.svg" alt="" width={Math.round(size * 0.56)} height={Math.round(size * 0.56)} />
    </span>
  );
}
