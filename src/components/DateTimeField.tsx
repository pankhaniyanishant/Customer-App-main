import React, { useState } from 'react';
import { Platform, Pressable, Text, View, StyleSheet } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { colors, radius } from '../lib/theme';
import { dateOnly, timeOnly } from '../lib/format';

export function DateTimeField({ label, value, onChange, minimumDate }: { label: string; value: Date; onChange: (d: Date) => void; minimumDate?: Date }) {
  const [show, setShow] = useState<'date' | 'time' | null>(null);

  const open = (mode: 'date' | 'time') => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({ value, mode, minimumDate, is24Hour: false, onChange: (_e, d) => { if (d) onChange(d); } });
    } else if (Platform.OS === 'web') {
      // Web fallback: shift by a day / 30 min using simple prompts is clunky; use native inputs instead.
      setShow(mode);
    } else {
      setShow(mode);
    }
  };

  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.label}>{label}</Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Pressable onPress={() => open('date')} style={[s.box, { flex: 1.4 }]}><Text style={s.boxText}>{dateOnly(value)}</Text></Pressable>
        <Pressable onPress={() => open('time')} style={[s.box, { flex: 1 }]}><Text style={s.boxText}>{timeOnly(value)}</Text></Pressable>
      </View>
      {show && Platform.OS === 'web' && (
        <input type={show === 'date' ? 'date' : 'time'} autoFocus style={{ marginTop: 8, padding: 8 }}
          onChange={(e) => { const v = e.target.value; const d = new Date(value); if (show === 'date') { const [y, m, dd] = v.split('-').map(Number); d.setFullYear(y, m - 1, dd); } else { const [h, mi] = v.split(':').map(Number); d.setHours(h, mi); } onChange(d); setShow(null); }} />
      )}
      {show && Platform.OS === 'ios' && (
        <DateTimePicker value={value} mode={show} display={show === 'date' ? 'inline' : 'spinner'} minimumDate={minimumDate}
          onChange={(_e, d) => { if (d) onChange(d); if (show === 'time') setShow(null); }} />
      )}
      {show === 'date' && Platform.OS === 'ios' && <Pressable onPress={() => setShow(null)}><Text style={{ color: colors.primary, textAlign: 'right', marginTop: 4 }}>Done</Text></Pressable>}
    </View>
  );
}

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromYmd = (v: string) => { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); };

/** Optional date-only field. Value is 'YYYY-MM-DD' or '' (no preference). */
export function DateField({ label, value, onChange, minimumDate, placeholder = 'Select a date', hint }: { label: string; value: string; onChange: (v: string) => void; minimumDate?: Date; placeholder?: string; hint?: string }) {
  const [show, setShow] = useState(false);
  const current = value ? fromYmd(value) : (minimumDate || new Date());
  const open = () => {
    if (Platform.OS === 'android') DateTimePickerAndroid.open({ value: current, mode: 'date', minimumDate, onChange: (e, d) => { if (e.type === 'set' && d) onChange(ymd(d)); } });
    else setShow(true);
  };
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.label}>{label}</Text>
      {Platform.OS === 'web' ? (
        <input type="date" value={value} min={minimumDate ? ymd(minimumDate) : undefined} aria-label={label}
          onChange={(e) => onChange(e.target.value)}
          style={{ border: `1px solid ${colors.border}`, borderRadius: radius.sm, padding: '11px 12px', fontSize: 15, color: value ? colors.text : colors.muted, background: colors.surface, fontFamily: 'inherit', width: '100%', boxSizing: 'border-box' }} />
      ) : (
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Pressable onPress={open} style={[s.box, { flex: 1 }]}><Text style={[s.boxText, !value && { color: colors.muted }]}>{value ? dateOnly(fromYmd(value)) : placeholder}</Text></Pressable>
          {!!value && <Pressable onPress={() => { onChange(''); setShow(false); }} hitSlop={8}><Text style={{ color: colors.primary, fontWeight: '600' }}>Clear</Text></Pressable>}
        </View>
      )}
      {show && Platform.OS === 'ios' && (
        <>
          <DateTimePicker value={current} mode="date" display="inline" minimumDate={minimumDate} onChange={(_e, d) => { if (d) onChange(ymd(d)); }} />
          <Pressable onPress={() => setShow(false)}><Text style={{ color: colors.primary, textAlign: 'right', marginTop: 4 }}>Done</Text></Pressable>
        </>
      )}
      {hint && <Text style={{ fontSize: 12, color: colors.muted, marginTop: 4 }}>{hint}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6 },
  box: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 12, backgroundColor: colors.surface },
  boxText: { fontSize: 15, color: colors.text },
});
