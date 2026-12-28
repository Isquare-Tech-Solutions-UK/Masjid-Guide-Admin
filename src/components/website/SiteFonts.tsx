import { SITE_FONTS_URL } from '@/lib/site-themes';

/** Loads the looks' heading typefaces for the previews (React hoists it into the head). */
export default function SiteFonts() {
  return <link rel="stylesheet" href={SITE_FONTS_URL} precedence="default" />;
}
