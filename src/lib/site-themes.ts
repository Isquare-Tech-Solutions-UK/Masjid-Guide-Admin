/**
 * The ten masjid website looks (Figma "Site" variables, Website page · 04 Theme gallery).
 * A look changes colours, corners and the heading typeface; pages and content stay the same.
 * The website app reads the same values (design-tokens/site-themes.json).
 */
export interface SiteTheme {
  key: string;
  name: string;
  description: string;
  /** For the Change the look filters. */
  style: 'traditional' | 'modern';
  tone: 'light' | 'dark';
  /** Heading typeface (Google Fonts). */
  font: string;
  pageBg: string;
  text: string;
  textMuted: string;
  brand: string;
  brandStrong: string;
  brandSubtle: string;
  onBrand: string;
  accent: string;
  accentSubtle: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  navBg: string;
  navText: string;
  navBorder: string;
  heroBg: string;
  heroText: string;
  heroMuted: string;
  heroAccent: string;
  onHeroAccent: string;
  heroCard: string;
  heroCardBorder: string;
  heroCardText: string;
  heroCardMuted: string;
  footerBg: string;
  footerText: string;
  footerMuted: string;
  pattern: string;
  radiusButton: number;
  radiusCard: number;
}

export const SITE_THEMES: readonly SiteTheme[] = [
  {"key": "classic", "name": "Classic", "description": "Deep green and gold", "style": "traditional", "tone": "light", "font": "Urbanist", "pageBg": "#f6f7f9", "text": "#1a1b25", "textMuted": "#666d80", "brand": "#077734", "brandStrong": "#064e24", "brandSubtle": "#eef8f1", "onBrand": "#ffffff", "accent": "#b8870a", "accentSubtle": "#fdf8ec", "surface": "#ffffff", "surfaceAlt": "#eef8f1", "border": "#eceff3", "navBg": "#ffffff", "navText": "#1a1b25", "navBorder": "#eceff3", "heroBg": "#064e24", "heroText": "#ffffff", "heroMuted": "#ffffffbf", "heroAccent": "#ebcb7a", "onHeroAccent": "#02230f", "heroCard": "#ffffff", "heroCardBorder": "#ffffff", "heroCardText": "#1a1b25", "heroCardMuted": "#666d80", "footerBg": "#053f1e", "footerText": "#ffffff", "footerMuted": "#ffffffb2", "pattern": "#ffffff", "radiusButton": 999, "radiusCard": 20},
  {"key": "modern", "name": "Modern", "description": "Near-black green, bold", "style": "modern", "tone": "dark", "font": "Urbanist", "pageBg": "#ffffff", "text": "#0d1f16", "textMuted": "#5b6b62", "brand": "#077734", "brandStrong": "#02230f", "brandSubtle": "#e6f2ea", "onBrand": "#ffffff", "accent": "#c9971f", "accentSubtle": "#fbf3de", "surface": "#f3f6f4", "surfaceAlt": "#e8f1eb", "border": "#dde6e0", "navBg": "#02230f", "navText": "#ffffff", "navBorder": "#ffffff1a", "heroBg": "#02230f", "heroText": "#ffffff", "heroMuted": "#ffffffb2", "heroAccent": "#ebcb7a", "onHeroAccent": "#02230f", "heroCard": "#ffffff14", "heroCardBorder": "#ffffff29", "heroCardText": "#ffffff", "heroCardMuted": "#ffffffb2", "footerBg": "#02230f", "footerText": "#ffffff", "footerMuted": "#ffffff99", "pattern": "#ebcb7a", "radiusButton": 14, "radiusCard": 28},
  {"key": "simple", "name": "Simple", "description": "White and minimal", "style": "modern", "tone": "light", "font": "Urbanist", "pageBg": "#ffffff", "text": "#1a1b25", "textMuted": "#666d80", "brand": "#077734", "brandStrong": "#06622b", "brandSubtle": "#f1f7f3", "onBrand": "#ffffff", "accent": "#077734", "accentSubtle": "#eef8f1", "surface": "#ffffff", "surfaceAlt": "#f6f7f9", "border": "#e3e6eb", "navBg": "#ffffff", "navText": "#1a1b25", "navBorder": "#eceff3", "heroBg": "#ffffff", "heroText": "#1a1b25", "heroMuted": "#666d80", "heroAccent": "#077734", "onHeroAccent": "#ffffff", "heroCard": "#f6f7f9", "heroCardBorder": "#e3e6eb", "heroCardText": "#1a1b25", "heroCardMuted": "#666d80", "footerBg": "#f6f7f9", "footerText": "#1a1b25", "footerMuted": "#666d80", "pattern": "#077734", "radiusButton": 8, "radiusCard": 10},
  {"key": "heritage", "name": "Heritage", "description": "Burgundy, cream and gold", "style": "traditional", "tone": "light", "font": "Playfair Display", "pageBg": "#fbf7ef", "text": "#2b1a1e", "textMuted": "#6e5a5e", "brand": "#7a2335", "brandStrong": "#5a1a26", "brandSubtle": "#f6e9ec", "onBrand": "#ffffff", "accent": "#a87b1e", "accentSubtle": "#fbf1dc", "surface": "#ffffff", "surfaceAlt": "#f3eadb", "border": "#e8dcc8", "navBg": "#fbf7ef", "navText": "#2b1a1e", "navBorder": "#e8dcc8", "heroBg": "#5a1a26", "heroText": "#fff8ee", "heroMuted": "#fff8eebf", "heroAccent": "#e8c27a", "onHeroAccent": "#3e1019", "heroCard": "#fffbf4", "heroCardBorder": "#fffbf4", "heroCardText": "#2b1a1e", "heroCardMuted": "#6e5a5e", "footerBg": "#3e1019", "footerText": "#fff8ee", "footerMuted": "#fff8eeb2", "pattern": "#e8c27a", "radiusButton": 10, "radiusCard": 12},
  {"key": "andalus", "name": "Andalus", "description": "Teal tiles and terracotta", "style": "traditional", "tone": "light", "font": "El Messiri", "pageBg": "#f5f1ea", "text": "#10292e", "textMuted": "#55686b", "brand": "#127a86", "brandStrong": "#0e3b43", "brandSubtle": "#e3f1f2", "onBrand": "#ffffff", "accent": "#c8643b", "accentSubtle": "#fbede6", "surface": "#ffffff", "surfaceAlt": "#e7f0ef", "border": "#dce5e3", "navBg": "#ffffff", "navText": "#10292e", "navBorder": "#dce5e3", "heroBg": "#0e3b43", "heroText": "#ffffff", "heroMuted": "#ffffffbf", "heroAccent": "#f2b880", "onHeroAccent": "#0a2b31", "heroCard": "#ffffff", "heroCardBorder": "#ffffff", "heroCardText": "#10292e", "heroCardMuted": "#55686b", "footerBg": "#0a2b31", "footerText": "#ffffff", "footerMuted": "#ffffffb2", "pattern": "#f2b880", "radiusButton": 999, "radiusCard": 18},
  {"key": "midnight", "name": "Midnight", "description": "Dark — navy and gold", "style": "modern", "tone": "dark", "font": "Cormorant Garamond", "pageBg": "#0b1220", "text": "#f2f4f8", "textMuted": "#9aa6bc", "brand": "#e9c46a", "brandStrong": "#c9a34a", "brandSubtle": "#1f2a3f", "onBrand": "#0b1220", "accent": "#e9c46a", "accentSubtle": "#2b2a1f", "surface": "#121b2e", "surfaceAlt": "#18233a", "border": "#243049", "navBg": "#050b16", "navText": "#f2f4f8", "navBorder": "#1a2438", "heroBg": "#050b16", "heroText": "#ffffff", "heroMuted": "#ffffffb2", "heroAccent": "#e9c46a", "onHeroAccent": "#0b1220", "heroCard": "#121b2e", "heroCardBorder": "#243049", "heroCardText": "#f2f4f8", "heroCardMuted": "#9aa6bc", "footerBg": "#050b16", "footerText": "#f2f4f8", "footerMuted": "#f2f4f899", "pattern": "#e9c46a", "radiusButton": 12, "radiusCard": 16},
  {"key": "sand", "name": "Sand", "description": "Warm beige and olive", "style": "traditional", "tone": "light", "font": "Lora", "pageBg": "#f7f1e6", "text": "#2e2a20", "textMuted": "#6d6555", "brand": "#5e6b2e", "brandStrong": "#3f4a1c", "brandSubtle": "#eef0e2", "onBrand": "#ffffff", "accent": "#a9772e", "accentSubtle": "#f6ead5", "surface": "#fffdf8", "surfaceAlt": "#efe5d2", "border": "#e4d7bf", "navBg": "#f7f1e6", "navText": "#2e2a20", "navBorder": "#e4d7bf", "heroBg": "#ebddc3", "heroText": "#2e2a20", "heroMuted": "#6d6555", "heroAccent": "#5e6b2e", "onHeroAccent": "#ffffff", "heroCard": "#fffdf8", "heroCardBorder": "#e4d7bf", "heroCardText": "#2e2a20", "heroCardMuted": "#6d6555", "footerBg": "#3f4a1c", "footerText": "#fffdf8", "footerMuted": "#fffdf8b2", "pattern": "#a9772e", "radiusButton": 999, "radiusCard": 14},
  {"key": "ocean", "name": "Ocean", "description": "Deep blue and amber", "style": "modern", "tone": "light", "font": "Plus Jakarta Sans", "pageBg": "#f4f8fb", "text": "#0f2233", "textMuted": "#5a6b7b", "brand": "#1565a6", "brandStrong": "#0b3c5d", "brandSubtle": "#e5f0fa", "onBrand": "#ffffff", "accent": "#d9822b", "accentSubtle": "#fcefe1", "surface": "#ffffff", "surfaceAlt": "#e6f0f7", "border": "#dce7f0", "navBg": "#ffffff", "navText": "#0f2233", "navBorder": "#dce7f0", "heroBg": "#0b3c5d", "heroText": "#ffffff", "heroMuted": "#ffffffbf", "heroAccent": "#f2a541", "onHeroAccent": "#082c45", "heroCard": "#ffffff", "heroCardBorder": "#ffffff", "heroCardText": "#0f2233", "heroCardMuted": "#5a6b7b", "footerBg": "#082c45", "footerText": "#ffffff", "footerMuted": "#ffffffb2", "pattern": "#ffffff", "radiusButton": 12, "radiusCard": 18},
  {"key": "bloom", "name": "Bloom", "description": "Plum and gold, soft", "style": "traditional", "tone": "light", "font": "Nunito", "pageBg": "#fbf6f9", "text": "#2a1426", "textMuted": "#6f5a6a", "brand": "#8e3b78", "brandStrong": "#4b2142", "brandSubtle": "#f5e6f0", "onBrand": "#ffffff", "accent": "#b9852f", "accentSubtle": "#faf0dd", "surface": "#ffffff", "surfaceAlt": "#f4e8f0", "border": "#ebdde6", "navBg": "#ffffff", "navText": "#2a1426", "navBorder": "#ebdde6", "heroBg": "#4b2142", "heroText": "#ffffff", "heroMuted": "#ffffffc7", "heroAccent": "#e7b66b", "onHeroAccent": "#3a1833", "heroCard": "#ffffff", "heroCardBorder": "#ffffff", "heroCardText": "#2a1426", "heroCardMuted": "#6f5a6a", "footerBg": "#3a1833", "footerText": "#ffffff", "footerMuted": "#ffffffb2", "pattern": "#e7b66b", "radiusButton": 999, "radiusCard": 24},
  {"key": "mono", "name": "Mono", "description": "Black and white, sharp", "style": "modern", "tone": "dark", "font": "Bricolage Grotesque", "pageBg": "#ffffff", "text": "#111111", "textMuted": "#5e5e5e", "brand": "#111111", "brandStrong": "#000000", "brandSubtle": "#f2f2f2", "onBrand": "#ffffff", "accent": "#077734", "accentSubtle": "#eaf5ee", "surface": "#ffffff", "surfaceAlt": "#f4f4f4", "border": "#e2e2e2", "navBg": "#ffffff", "navText": "#111111", "navBorder": "#e2e2e2", "heroBg": "#111111", "heroText": "#ffffff", "heroMuted": "#ffffffb2", "heroAccent": "#ffffff", "onHeroAccent": "#111111", "heroCard": "#ffffff", "heroCardBorder": "#ffffff", "heroCardText": "#111111", "heroCardMuted": "#5e5e5e", "footerBg": "#111111", "footerText": "#ffffff", "footerMuted": "#ffffff99", "pattern": "#ffffff", "radiusButton": 4, "radiusCard": 4},
];

export const DEFAULT_SITE_THEME = 'classic';

const SERIF = new Set(['Playfair Display', 'Cormorant Garamond', 'Lora']);

/** CSS font-family for a look's headings, with a fallback while it loads. */
export function headingFont(t: SiteTheme): string {
  return `"${t.font}", ${SERIF.has(t.font) ? 'Georgia, serif' : 'system-ui, sans-serif'}`;
}

/** One Google Fonts stylesheet with every look's heading typeface (for previews). */
export const SITE_FONTS_URL = `https://fonts.googleapis.com/css2?${[...new Set(SITE_THEMES.map((t) => t.font))]
  .map((f) => `family=${f.replace(/ /g, '+')}:wght@600;700`).join('&')}&family=Noto+Sans+Arabic:wght@400;500&display=swap`;

export function siteTheme(key: string): SiteTheme {
  return SITE_THEMES.find((t) => t.key === key) ?? SITE_THEMES[0];
}
