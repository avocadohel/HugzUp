import { Text as RNText, StyleSheet, type TextProps } from 'react-native';

// Traduce fontWeight a la variante correspondiente de Plus Jakarta Sans,
// porque en Android las fuentes propias no admiten fontWeight.
const FAMILY: Record<string, string> = {
  '100': 'PlusJakartaSans_400Regular',
  '200': 'PlusJakartaSans_400Regular',
  '300': 'PlusJakartaSans_400Regular',
  '400': 'PlusJakartaSans_400Regular',
  '500': 'PlusJakartaSans_500Medium',
  '600': 'PlusJakartaSans_600SemiBold',
  '700': 'PlusJakartaSans_700Bold',
  '800': 'PlusJakartaSans_800ExtraBold',
  '900': 'PlusJakartaSans_800ExtraBold',
};

export function Text({ style, ...rest }: TextProps) {
  const flat = StyleSheet.flatten(style) ?? {};
  if (flat.fontFamily) return <RNText {...rest} style={style} />;
  const raw = String(flat.fontWeight ?? '400');
  const w = raw === 'normal' ? '400' : raw === 'bold' ? '700' : raw;
  const italic = flat.fontStyle === 'italic';
  const family = italic
    ? Number(w) >= 600
      ? 'PlusJakartaSans_600SemiBold_Italic'
      : 'PlusJakartaSans_400Regular_Italic'
    : (FAMILY[w] ?? FAMILY['400']);
  return <RNText {...rest} style={[style, { fontFamily: family, fontWeight: 'normal', fontStyle: 'normal' }]} />;
}
