/**
 * The five Masjid TV colour themes (Figma "06 TV Theme" variables). The TV
 * app uses the same values; prayer times stay large and clear in each.
 */
export interface TvTheme {
  key: 'emerald' | 'midnight' | 'maroon' | 'teal' | 'daylight';
  name: string;
  description: string;
  bg: string;
  surface: string;
  border: string;
  text: string;
  textMuted: string;
  accent: string;
  /** Text on the accent colour (the next-Jama'ah card in its last 5 minutes). */
  onAccent: string;
  highlight: string;
  onHighlight: string;
  onHighlightMuted: string;
  pattern: string;
}

export const TV_THEMES: readonly TvTheme[] = [
  { key: 'emerald', name: 'Emerald', description: 'Deep green and gold', bg: '#064e24', surface: '#ffffff1f', border: '#ffffff33', text: '#ffffff', textMuted: '#ffffffb8', accent: '#ebcb7a', onAccent: '#02230f', highlight: '#ffffff', onHighlight: '#053f1e', onHighlightMuted: '#077734', pattern: '#ffffff' },
  { key: 'midnight', name: 'Midnight', description: 'Navy and gold · calm in dim halls', bg: '#0b1b33', surface: '#ffffff1f', border: '#ffffff33', text: '#ffffff', textMuted: '#ffffffb8', accent: '#e9c46a', onAccent: '#0b1b33', highlight: '#ffffff', onHighlight: '#0b1b33', onHighlightMuted: '#2f5d9e', pattern: '#e9c46a' },
  { key: 'maroon', name: 'Maroon', description: 'Burgundy and cream · warm, traditional', bg: '#4a1020', surface: '#ffffff1f', border: '#ffffff33', text: '#ffffff', textMuted: '#ffffffb8', accent: '#f0c987', onAccent: '#3a0b18', highlight: '#fff7ec', onHighlight: '#4a1020', onHighlightMuted: '#8a2b40', pattern: '#f0c987' },
  { key: 'teal', name: 'Teal', description: 'Teal with terracotta · Ottoman tiles', bg: '#0e3b43', surface: '#ffffff1f', border: '#ffffff33', text: '#ffffff', textMuted: '#ffffffb8', accent: '#f2b880', onAccent: '#0e3b43', highlight: '#ffffff', onHighlight: '#0e3b43', onHighlightMuted: '#1d7a85', pattern: '#ffffff' },
  { key: 'daylight', name: 'Daylight', description: 'Light ivory · for bright halls and entrances', bg: '#f6f1e4', surface: '#ffffffe5', border: '#1a1b251a', text: '#1a1b25', textMuted: '#1a1b259e', accent: '#8f6806', onAccent: '#02230f', highlight: '#077734', onHighlight: '#ffffff', onHighlightMuted: '#ffffffcc', pattern: '#077734' },
];

export const DEFAULT_TV_THEME = 'emerald';

export function tvTheme(key: string): TvTheme {
  return TV_THEMES.find((t) => t.key === key) ?? TV_THEMES[0];
}
