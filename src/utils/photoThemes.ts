export type PhotoThemeId =
  | 'cyber-neon'
  | 'royal-gold'
  | 'emerald-matrix'
  | 'arctic-chrome';

export interface PhotoThemeConfig {
  id: PhotoThemeId;
  label: string;
  swatchHex: string;
  primaryHex: string;
  secondaryHex: string;
  rimHex: string;
  bgInnerHex: string;
  bgOuterHex: string;
  accentText: string;
}

export const PHOTO_THEMES: PhotoThemeConfig[] = [
  {
    id: 'cyber-neon',
    label: 'Cyber Neon',
    swatchHex: '#FF32C8',
    primaryHex: '#FF32C8',
    secondaryHex: '#7E22CE',
    rimHex: '#D9A441',
    bgInnerHex: '#3B1166',
    bgOuterHex: '#130722',
    accentText: 'CYBER GARAGE EDITION',
  },
  {
    id: 'royal-gold',
    label: 'Royal Gold',
    swatchHex: '#D9A441',
    primaryHex: '#D9A441',
    secondaryHex: '#92400E',
    rimHex: '#FBBF24',
    bgInnerHex: '#42290A',
    bgOuterHex: '#150E05',
    accentText: 'OBSIDIAN GOLD EDITION',
  },
  {
    id: 'emerald-matrix',
    label: 'Emerald Matrix',
    swatchHex: '#10B981',
    primaryHex: '#10B981',
    secondaryHex: '#047857',
    rimHex: '#34D399',
    bgInnerHex: '#083828',
    bgOuterHex: '#04140F',
    accentText: 'TECH MATRIX EDITION',
  },
  {
    id: 'arctic-chrome',
    label: 'Arctic Chrome',
    swatchHex: '#A78BFA',
    primaryHex: '#C4B5FD',
    secondaryHex: '#6D28D9',
    rimHex: '#F8FAFC',
    bgInnerHex: '#251D3D',
    bgOuterHex: '#0B0914',
    accentText: 'PLATINUM STUDIO EDITION',
  },
];

export function getPhotoThemeConfig(id: PhotoThemeId): PhotoThemeConfig {
  return PHOTO_THEMES.find((t) => t.id === id) || PHOTO_THEMES[0];
}
