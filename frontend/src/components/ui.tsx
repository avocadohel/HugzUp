import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { Text } from '@/components/text';
import { C, G, R, S, TAB_SPACE, shadow, shadowStrong } from '@/constants/theme';
import { personById } from '@/lib/data';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export const tap = () => {
  Haptics.selectionAsync().catch(() => {});
};

export function Icon({ name, size = 20, color = C.ink }: { name: IconName; size?: number; color?: string }) {
  return <Ionicons name={name} size={size} color={color} />;
}

/** Icono dentro de un círculo de color suave. */
export function IconBadge({
  name,
  color = C.coral,
  bg = C.coralSoft,
  size = 44,
}: {
  name: IconName;
  color?: string;
  bg?: string;
  size?: number;
}) {
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.36, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={name} size={size * 0.5} color={color} />
    </View>
  );
}

export function Screen({ children, style, tabs }: { children: ReactNode; style?: StyleProp<ViewStyle>; tabs?: boolean }) {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={[{ padding: S.lg, paddingBottom: tabs ? TAB_SPACE : 48, gap: S.lg }, style]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable
        onPress={() => {
          tap();
          onPress();
        }}
        style={({ pressed }) => [styles.card, pressed && { transform: [{ scale: 0.985 }], opacity: 0.95 }, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'gold' | 'dark' | 'glass';

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  style,
  small,
  icon,
}: {
  title: string;
  onPress: () => void;
  variant?: BtnVariant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
  icon?: IconName;
}) {
  const v = BTN[variant];
  const pad = small ? { paddingVertical: 10, paddingHorizontal: 16 } : { paddingVertical: 16, paddingHorizontal: 22 };
  const content = (
    <View style={[styles.btnInner, pad]}>
      {icon && <Ionicons name={icon} size={small ? 16 : 19} color={v.fg} />}
      <Text style={[styles.btnText, small && { fontSize: 14 }, { color: v.fg }]}>{title}</Text>
    </View>
  );
  const gradient = variant === 'primary' ? G.brand : variant === 'gold' ? G.gold : null;
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        gradient && !disabled ? (variant === 'gold' ? styles.goldShadow : shadowStrong) : null,
        !gradient && { backgroundColor: v.bg, borderColor: v.border, borderWidth: v.border === 'transparent' ? 0 : 1.5 },
        pressed && { transform: [{ scale: 0.97 }] },
        disabled && { opacity: 0.45 },
        style,
      ]}>
      {gradient ? (
        <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: R.pill }}>
          {content}
        </LinearGradient>
      ) : (
        content
      )}
    </Pressable>
  );
}

const BTN: Record<BtnVariant, { bg: string; fg: string; border: string }> = {
  primary: { bg: C.coral, fg: C.white, border: 'transparent' },
  gold: { bg: C.gold, fg: C.white, border: 'transparent' },
  secondary: { bg: C.coralSoft, fg: C.coralDark, border: 'transparent' },
  ghost: { bg: C.white, fg: C.ink, border: C.line },
  danger: { bg: C.dangerSoft, fg: C.danger, border: 'transparent' },
  dark: { bg: C.ink, fg: C.white, border: 'transparent' },
  glass: { bg: 'rgba(255,255,255,0.18)', fg: C.white, border: 'rgba(255,255,255,0.35)' },
};

export function Chip({ label, selected, onPress, icon }: { label: string; selected?: boolean; onPress?: () => void; icon?: IconName }) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress?.();
      }}
      style={[styles.chip, selected && styles.chipOn]}>
      {icon && <Ionicons name={icon} size={14} color={selected ? C.white : C.inkSoft} />}
      <Text style={[styles.chipText, selected && { color: C.white }]}>{label}</Text>
    </Pressable>
  );
}

export function H1({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.h1, style]}>{children}</Text>;
}
export function H2({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.h2, style]}>{children}</Text>;
}
export function P({ children, style, muted }: { children: ReactNode; style?: StyleProp<TextStyle>; muted?: boolean }) {
  return <Text style={[styles.p, muted && { color: C.inkSoft }, style]}>{children}</Text>;
}
export function Small({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.small, style]}>{children}</Text>;
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: S.sm }}>
      <Text style={styles.h2}>{title}</Text>
      {action && (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={{ color: C.coralDark, fontWeight: '700', fontSize: 14 }}>{action}</Text>
        </Pressable>
      )}
    </View>
  );
}

export function Pill({ text, color = C.coralDark, bg = C.coralSoft, icon }: { text: string; color?: string; bg?: string; icon?: IconName }) {
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      {icon && <Ionicons name={icon} size={12} color={color} />}
      <Text style={[styles.pillText, { color }]}>{text}</Text>
    </View>
  );
}

export function lighten(hex: string, amt = 0.35) {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const mix = (c: number) => Math.round(c + (255 - c) * amt);
  return `#${((1 << 24) + (mix(r) << 16) + (mix(g) << 8) + mix(b)).toString(16).slice(1)}`;
}

export function Avatar({ id, size = 40, ring }: { id: string; size?: number; ring?: string }) {
  const p = personById(id);
  const name = id === 'me' ? 'Tú' : (p?.name ?? '?');
  const colors: readonly [string, string] = id === 'me' ? [G.brand[0], G.brand[1]] : [lighten(p?.color ?? C.inkMuted), p?.color ?? C.inkMuted];
  const inner = (
    <LinearGradient
      colors={colors}
      start={{ x: 0.2, y: 0 }}
      end={{ x: 0.8, y: 1 }}
      style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: C.white, fontWeight: '800', fontSize: size * (id === 'me' ? 0.34 : 0.4) }}>{id === 'me' ? name : name.slice(0, 1)}</Text>
    </LinearGradient>
  );
  if (!ring) return inner;
  return <View style={{ padding: 2.5, borderRadius: size, backgroundColor: ring }}>{inner}</View>;
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: S.sm }, style]}>{children}</View>;
}

export function Note({ children, icon = 'information-circle' }: { children: ReactNode; icon?: IconName }) {
  return (
    <View style={styles.note}>
      <Ionicons name={icon} size={18} color={C.inkMuted} style={{ marginTop: 1 }} />
      <Text style={styles.noteText}>{children}</Text>
    </View>
  );
}

export function StarsInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <Row style={{ gap: 8 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable
          key={n}
          onPress={() => {
            tap();
            onChange(n);
          }}
          hitSlop={6}>
          <Ionicons name={n <= value ? 'star' : 'star-outline'} size={36} color={n <= value ? C.gold : C.line} />
        </Pressable>
      ))}
    </Row>
  );
}

export function ProgressBar({ value, colors = G.brand }: { value: number; colors?: readonly [string, string, ...string[]] }) {
  return (
    <View style={{ height: 10, borderRadius: 5, backgroundColor: C.line, overflow: 'hidden' }}>
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ width: `${Math.max(0.04, Math.min(1, value)) * 100}%`, height: '100%', borderRadius: 5 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.white,
    borderRadius: R.md,
    padding: S.lg,
    gap: S.sm,
    borderWidth: 1.5,
    borderColor: 'transparent',
    ...shadow,
  },
  btn: { borderRadius: R.pill },
  btnInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnText: { fontSize: 16, fontWeight: '700', letterSpacing: 0.1 },
  goldShadow: { shadowColor: C.goldDark, shadowOpacity: 0.35, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: R.pill,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.line,
  },
  chipOn: { backgroundColor: C.ink, borderColor: C.ink },
  chipText: { color: C.ink, fontWeight: '600', fontSize: 14 },
  h1: { fontSize: 28, fontWeight: '800', color: C.ink, letterSpacing: -0.6 },
  h2: { fontSize: 19, fontWeight: '800', color: C.ink, letterSpacing: -0.3 },
  p: { fontSize: 15, color: C.ink, lineHeight: 22 },
  small: { fontSize: 13, color: C.inkSoft, lineHeight: 19 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: R.pill, alignSelf: 'flex-start' },
  pillText: { fontSize: 12, fontWeight: '700' },
  note: { flexDirection: 'row', gap: 8, backgroundColor: '#F3EEEB', padding: S.md, borderRadius: R.sm },
  noteText: { flex: 1, fontSize: 13, color: C.inkSoft, lineHeight: 19 },
});
