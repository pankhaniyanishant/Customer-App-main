import React, { type ReactNode } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator, ScrollView, RefreshControl, type ViewStyle, type TextInputProps, type TextStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, statusTone } from '../lib/theme';
import { title as titleCase } from '../lib/format';

export function Screen({ children, scroll = true, refreshing, onRefresh, padded = true, style }: { children: ReactNode; scroll?: boolean; refreshing?: boolean; onRefresh?: () => void; padded?: boolean; style?: ViewStyle }) {
  const insets = useSafeAreaInsets();
  const pad = padded ? { padding: 16, paddingBottom: 32 + insets.bottom } : { paddingBottom: insets.bottom };
  if (!scroll) return <View style={[{ flex: 1, backgroundColor: colors.bg }, pad, style]}>{children}</View>;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={[pad, style]} keyboardShouldPersistTaps="handled"
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={colors.primary} /> : undefined}>
      {children}
    </ScrollView>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: ViewStyle; onPress?: () => void }) {
  const body = <View style={[s.card, style]}>{children}</View>;
  if (!onPress) return body;
  return <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>{body}</Pressable>;
}

export function Button({ title, onPress, variant = 'primary', loading, disabled, style, small }: { title: string; onPress?: () => void; variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'accent' | 'ghost'; loading?: boolean; disabled?: boolean; style?: ViewStyle; small?: boolean }) {
  const bg = { primary: colors.primary, secondary: colors.surface, danger: colors.danger, success: colors.success, accent: colors.accent, ghost: 'transparent' }[variant];
  const fg = variant === 'secondary' || variant === 'ghost' ? colors.text : '#fff';
  return (
    <Pressable onPress={onPress} disabled={disabled || loading}
      style={({ pressed }) => [s.btn, small && s.btnSmall, { backgroundColor: bg, borderColor: variant === 'secondary' ? colors.border : bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }, style]}>
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[s.btnText, small && { fontSize: 13 }, { color: fg }]}>{title}</Text>}
    </Pressable>
  );
}

export function Input({ label, hint, error, style, ...props }: TextInputProps & { label?: string; hint?: string; error?: string; style?: TextStyle }) {
  return (
    <View style={{ marginBottom: 14 }}>
      {label && <Text style={s.label}>{label}</Text>}
      <TextInput placeholderTextColor={colors.muted} {...props} style={[s.input, error ? { borderColor: colors.danger } : null, style]} />
      {hint && !error && <Text style={s.hint}>{hint}</Text>}
      {error && <Text style={[s.hint, { color: colors.danger }]}>{error}</Text>}
    </View>
  );
}

export function Badge({ status, label }: { status: string; label?: string }) {
  const tone = statusTone[status] || { bg: colors.neutralSoft, fg: colors.neutral };
  return <View style={[s.badge, { backgroundColor: tone.bg }]}><Text style={[s.badgeText, { color: tone.fg }]}>{label || titleCase(status)}</Text></View>;
}

export function Row({ children, style, between }: { children: ReactNode; style?: ViewStyle; between?: boolean }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 8 }, between && { justifyContent: 'space-between' }, style]}>{children}</View>;
}

export function H1({ children, style }: { children: ReactNode; style?: TextStyle }) { return <Text style={[s.h1, style]}>{children}</Text>; }
export function H2({ children, style }: { children: ReactNode; style?: TextStyle }) { return <Text style={[s.h2, style]}>{children}</Text>; }
export function P({ children, muted, small, style, bold, numberOfLines, onPress }: { children: ReactNode; muted?: boolean; small?: boolean; bold?: boolean; style?: TextStyle; numberOfLines?: number; onPress?: () => void }) {
  return <Text numberOfLines={numberOfLines} onPress={onPress} style={[s.p, muted && { color: colors.muted }, small && { fontSize: 12.5 }, bold && { fontWeight: '600' }, style]}>{children}</Text>;
}

export function KV({ k, v }: { k: string; v: ReactNode }) {
  return <View style={s.kv}><Text style={s.kvK}>{k}</Text><View style={{ flex: 1, alignItems: 'flex-end' }}>{typeof v === 'string' || typeof v === 'number' ? <Text style={s.kvV}>{v}</Text> : v}</View></View>;
}

export function Empty({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return <View style={s.empty}><Text style={s.emptyTitle}>{title}</Text>{body && <Text style={[s.p, { color: colors.muted, textAlign: 'center' }]}>{body}</Text>}{action && <View style={{ marginTop: 14 }}>{action}</View>}</View>;
}

export function Loading() { return <View style={{ padding: 40, alignItems: 'center' }}><ActivityIndicator color={colors.primary} size="large" /></View>; }

export function Alert({ kind = 'info', children }: { kind?: 'info' | 'error' | 'success' | 'warning'; children: ReactNode }) {
  const map = { info: [colors.infoSoft, colors.info], error: [colors.dangerSoft, colors.danger], success: [colors.successSoft, colors.success], warning: [colors.warningSoft, colors.warning] }[kind];
  return <View style={{ backgroundColor: map[0], padding: 12, borderRadius: radius.sm, marginBottom: 12 }}><Text style={{ color: map[1], fontSize: 13.5, lineHeight: 19 }}>{children}</Text></View>;
}

export function Stat({ label, value, tone }: { label: string; value: ReactNode; tone?: string }) {
  return <View style={[s.card, { flex: 1, padding: 14 }]}><Text style={[s.hint, { marginTop: 0, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: '600' }]}>{label}</Text><Text style={{ fontSize: 22, fontWeight: '700', color: tone || colors.text, marginTop: 2 }}>{value}</Text></View>;
}

export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={s.seg}>{options.map((o) => (
      <Pressable key={o.value} onPress={() => onChange(o.value)} style={[s.segItem, value === o.value && s.segActive]}>
        <Text style={[s.segText, value === o.value && { color: colors.primary }]}>{o.label}</Text>
      </Pressable>))}
    </View>
  );
}

export function Stepper({ value, onChange, min = 1, max = 50, step = 1, suffix }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; suffix?: string }) {
  return (
    <Row style={{ gap: 0 }}>
      <Pressable onPress={() => onChange(Math.max(min, +(value - step).toFixed(2)))} style={s.stepBtn}><Text style={s.stepTxt}>−</Text></Pressable>
      <Text style={{ minWidth: 70, textAlign: 'center', fontSize: 17, fontWeight: '600' }}>{value}{suffix}</Text>
      <Pressable onPress={() => onChange(Math.min(max, +(value + step).toFixed(2)))} style={s.stepBtn}><Text style={s.stepTxt}>+</Text></Pressable>
    </Row>
  );
}

export function Stars({ value, onChange, size = 28 }: { value: number; onChange?: (v: number) => void; size?: number }) {
  return <Row style={{ gap: 4 }}>{[1, 2, 3, 4, 5].map((i) => <Pressable key={i} onPress={() => onChange?.(i)} disabled={!onChange}><Text style={{ fontSize: size, color: i <= value ? '#f59e0b' : colors.border }}>★</Text></Pressable>)}</Row>;
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: 16, marginBottom: 12 },
  btn: { paddingVertical: 13, paddingHorizontal: 18, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', borderWidth: 1, minHeight: 46 },
  btnSmall: { paddingVertical: 8, paddingHorizontal: 12, minHeight: 34 },
  btnText: { fontWeight: '600', fontSize: 15 },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 11, fontSize: 15, backgroundColor: colors.surface, color: colors.text },
  hint: { fontSize: 12, color: colors.muted, marginTop: 4 },
  badge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: radius.pill, alignSelf: 'flex-start' },
  badgeText: { fontSize: 12, fontWeight: '600' },
  h1: { fontSize: 24, fontWeight: '700', color: colors.text, letterSpacing: -0.3 },
  h2: { fontSize: 17, fontWeight: '600', color: colors.text },
  p: { fontSize: 14.5, color: colors.text, lineHeight: 20 },
  kv: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, gap: 12 },
  kvK: { color: colors.muted, fontSize: 13.5 }, kvV: { fontSize: 13.5, fontWeight: '500', color: colors.text, textAlign: 'right' },
  empty: { alignItems: 'center', padding: 32 }, emptyTitle: { fontSize: 16, fontWeight: '600', marginBottom: 6, color: colors.text },
  seg: { flexDirection: 'row', backgroundColor: colors.neutralSoft, borderRadius: radius.sm, padding: 3, marginBottom: 14 },
  segItem: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 6 }, segActive: { backgroundColor: colors.surface },
  segText: { fontSize: 13, fontWeight: '600', color: colors.muted },
  stepBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  stepTxt: { fontSize: 20, color: colors.primary, fontWeight: '600', lineHeight: 24 },
});
