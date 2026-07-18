import { useTheme } from '../contexts/ThemeContext';

export const LIGHT = {
  BG:        '#F6F5F2',
  SURFACE:   '#FFFFFF',
  SURFACE2:  '#EDECEA',
  SURFACE3:  '#E4E3DF',
  TEXT1:     '#1E1D1B',
  TEXT2:     '#5E5D59',
  TEXT3:     '#9E9C96',
  BORDER:    'rgba(30,29,27,0.09)',
  BORDER_MED:'rgba(30,29,27,0.15)',
  GREEN:     '#3D7A5A',
  GREEN_LT:  '#EAF3DE',
  RED:       '#A32D2D',
  RED_LT:    '#FCEBEB',
  AMBER:     '#854F0B',
  AMBER_LT:  '#FAEEDA',
  INFO:      '#185FA5',
  INFO_LT:   '#E6F1FB',
  BRAND:     '#1E5FD9',
  BRAND_LT:  '#E8EEFC',
  BRAND_GLOW:'rgba(30,95,217,0.16)',
  PREMIUM:   '#BA7517',
  PREMIUM_LT:'#FEF3C7',
  STATUS_BAR: 'dark-content' as 'dark-content' | 'light-content',
};

export const DARK = {
  BG:        '#0F1117',
  SURFACE:   '#1A1D27',
  SURFACE2:  '#22263A',
  SURFACE3:  '#2A2F45',
  TEXT1:     '#F0EFE9',
  TEXT2:     '#A8A6A0',
  TEXT3:     '#6A6865',
  BORDER:    'rgba(255,255,255,0.08)',
  BORDER_MED:'rgba(255,255,255,0.14)',
  GREEN:     '#4E9A72',
  GREEN_LT:  'rgba(78,154,114,0.18)',
  RED:       '#D94F4F',
  RED_LT:    'rgba(217,79,79,0.18)',
  AMBER:     '#C47B1A',
  AMBER_LT:  'rgba(196,123,26,0.18)',
  INFO:      '#3A82D4',
  INFO_LT:   'rgba(58,130,212,0.18)',
  BRAND:     '#5B8DF0',
  BRAND_LT:  'rgba(91,141,240,0.16)',
  BRAND_GLOW:'rgba(91,141,240,0.22)',
  PREMIUM:   '#D4922A',
  PREMIUM_LT:'rgba(212,146,42,0.18)',
  STATUS_BAR: 'light-content' as 'dark-content' | 'light-content',
};

export type Colors = typeof LIGHT;

export function useColors(): Colors {
  const { isDark } = useTheme();
  return isDark ? DARK : LIGHT;
}