export const colors = {
  background: '#07090E',
  surface: '#11141E',
  surfaceVariant: '#171B28',
  card: '#131622',
  stroke: '#FFFFFF14',
  divider: '#FFFFFF12',
  onBackground: '#F5F2EB',
  onSurface: '#E6E1D6',
  muted: '#9E988D',
  faint: '#5C564E',
  parchment: '#F6F2E9',
  parchmentBorder: '#E3DEC3',
  sepia: '#1C1814',
  sepiaSub: '#484239',
  success: '#6EE7B7',
  error: '#D9534F',
  onGold: '#07090E',
};

export const fonts = { sans: 'Inter-Regular', sansBold: 'Inter-Bold', serif: 'EBGaramond-Regular', serifBold: 'EBGaramond-Bold' };

export type Palette = { accent: string; accentSoft: string; glow: string; hero: string; card: string };

const PALETTES: Record<string, Palette> = {
  catholic: { accent: '#D4AF37', accentSoft: '#F3C068', glow: '#F3C068', hero: '#171B28', card: '#131622' },
  orthodox: { accent: '#E2B04A', accentSoft: '#F6E1AE', glow: '#B3243C', hero: '#4A1626', card: '#2A111B' },
  protestant: { accent: '#8DB8F2', accentSoft: '#D6E6FB', glow: '#2F6FD6', hero: '#12233F', card: '#101A2C' },
  anglican: { accent: '#9FCFAE', accentSoft: '#DCF0E2', glow: '#2E7D56', hero: '#132A20', card: '#101F19' },
};

export const paletteFor = (tradition: string): Palette => PALETTES[tradition] ?? PALETTES.catholic;
