/** The masjid's own logo tile (Figma "App Logo"): its uploaded logo, or the mosque glyph on brand green. */
export default function MasjidLogo({ url, size = 64 }: { url?: string | null; size?: number }) {
  const radius = size >= 64 ? 20 : 12.5;
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={url} alt="Masjid logo" width={size} height={size} className="shrink-0 object-cover border border-[var(--color-border-default)]" style={{ borderRadius: radius }} />
    );
  }
  return (
    <span className="shrink-0 bg-[var(--color-bg-brand)] flex items-center justify-center" style={{ width: size, height: size, borderRadius: radius }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/nav/mosque.svg" alt="" width={Math.round(size * 0.56)} height={Math.round(size * 0.56)} />
    </span>
  );
}
