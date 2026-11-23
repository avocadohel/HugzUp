// Sistema de diseño de HugzUp: coral cálido + cielo nocturno.
import type { ViewStyle } from 'react-native';

export const C = {
  coral: '#FF6B5B',
  coralDark: '#E5503F',
  peach: '#FF9A76',
  rose: '#F0507A',
  coralSoft: '#FFEDE9',
  coralBg: '#FFF6F3',
  ink: '#1F1A1C',
  inkSoft: '#6B6064',
  inkMuted: '#A79EA1',
  line: '#F0E8E5',
  white: '#FFFFFF',
  bg: '#FAF7F5',
  gold: '#F2B33D',
  goldDark: '#D99413',
  goldSoft: '#FFF5DE',
  night: '#0B0A1F',
  nightSoft: '#1A1636',
  violet: '#7C5CFF',
  violetSoft: '#EFEBFF',
  teal: '#18B5A4',
  tealSoft: '#E1F6F3',
  green: '#2E9D6A',
  greenSoft: '#E3F5EC',
  danger: '#D64545',
  dangerSoft: '#FDECEC',
} as const;

export const G = {
  brand: ['#FF8A65', '#FF5E62'] as const,
  sunset: ['#FFA07A', '#FF6B5B', '#F0507A'] as const,
  gold: ['#FFD27A', '#F2A93B'] as const,
  night: ['#05041A', '#120F35', '#2A1A4A'] as const,
  violet: ['#8F7BFF', '#6A4CF0'] as const,
  teal: ['#3DD6C3', '#159C8E'] as const,
};

export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const R = { sm: 12, md: 18, lg: 24, xl: 32, pill: 999 } as const;

export const shadow: ViewStyle = {
  shadowColor: '#4A2620',
  shadowOpacity: 0.08,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 8 },
  elevation: 3,
};

export const shadowStrong: ViewStyle = {
  shadowColor: '#C2412F',
  shadowOpacity: 0.3,
  shadowRadius: 20,
  shadowOffset: { width: 0, height: 10 },
  elevation: 8,
};

// Altura reservada para la barra de pestañas flotante.
export const TAB_SPACE = 110;
