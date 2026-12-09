// Design tokens, taken from the Thesis design canvas. Do not add colours here
// without updating docs/DESIGN.md: the audit script fails on any hex value not listed.

export const colors = {
  bg: '#F7F7F5',
  card: '#FFFFFF',
  border: '#E4E4E0',
  text: '#1C1917',
  muted: '#6B7280',
  track: '#E8E8E4',
  primary: '#1C1917', // primary buttons
  onPrimary: '#FFFFFF',
  accent: '#3B4BA8', // scores, progress, selected states
  accentPressed: '#2E3C8A',
  accentTint: '#EEF0FA',
  green: '#2F7D5B',
  greenTint: '#E9F4EE',
  red: '#B4443C',
  redTint: '#F8EAE8',
  caution: '#8A5A00',
  cautionText: '#6B4600', // body text on the caution tint
  cautionTint: '#FAF3E3',
  neutralTint: '#EFEFEB', // neutral chips (Moderate, source tags)
  neutralText: '#44403C',
  subtleBorder: '#9CA3AF', // unselected radio rings, dashed "add" chips
} as const;

export const radius = { card: 12, control: 8, pill: 999 } as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24 } as const;

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export type Tone = 'neutral' | 'accent' | 'green' | 'red' | 'caution' | 'solidRed';

export const toneColors: Record<Tone, { bg: string; fg: string }> = {
  neutral: { bg: colors.neutralTint, fg: colors.neutralText },
  accent: { bg: colors.accentTint, fg: colors.accent },
  green: { bg: colors.greenTint, fg: colors.green },
  red: { bg: colors.redTint, fg: colors.red },
  caution: { bg: colors.cautionTint, fg: colors.caution },
  solidRed: { bg: colors.red, fg: colors.onPrimary },
};

export const DISCLAIMER = 'Learning tool. Not investment advice.';
