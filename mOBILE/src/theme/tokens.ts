import type { TextStyle } from 'react-native';

// PID06 / FitNutro design tokens, from Figma node 8:90.
export const colors = {
  ink: '#0b0b0c',
  surface: '#15161a',
  surfaceRaised: '#1b1c21',
  lime: '#c8ff3d',
  paper: '#f2f2ee',
  mist: '#d8d9d2',
  fog: '#86887f',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, page: 24 } as const;
export const radius = { card: 16, pill: 999 } as const;
export const layout = { maxContentWidth: 600, minimumTouchTarget: 48 } as const;
export const fonts = {
  regular: 'Barlow_400Regular',
  medium: 'Barlow_500Medium',
  boldCondensed: 'BarlowCondensed_700Bold',
} as const;

export const typography = {
  small: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 14 },
  title: { fontFamily: fonts.boldCondensed, fontSize: 34, lineHeight: 36 },
  value: { fontFamily: fonts.boldCondensed, fontSize: 30, lineHeight: 32 },
  section: { fontFamily: fonts.boldCondensed, fontSize: 24, lineHeight: 27 },
} satisfies Record<string, TextStyle>;
