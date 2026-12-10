import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { api, errMsg } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { colors, radius } from '../../lib/theme';
import { Screen, Card, Button, Input, P, H2, Alert, Row } from '../../components/ui';
import { DateField } from '../../components/DateTimeField';
import type { TrainingMode, TrainingRequest, TrainingType } from '../../lib/types';

const TYPES: { value: TrainingType; label: string; desc: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: 'housekeeping', label: 'Hospital Housekeeping & Cleaning', desc: 'Ward cleaning, sanitisation, biomedical waste segregation', icon: 'sparkles-outline' },
  { value: 'patient_care', label: 'Basic Patient Care', desc: 'Patient handling, hygiene support, bed-making', icon: 'medkit-outline' },
  { value: 'both', label: 'Both', desc: 'Housekeeping & cleaning plus basic patient care', icon: 'layers-outline' },
];
const MODES: { value: TrainingMode; label: string; desc: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: 'onsite', label: 'On-Site Hospital Training', desc: 'Our trainers come to your hospital', icon: 'business-outline' },
  { value: 'centre', label: 'GRUUTO Training Centre', desc: 'Your staff attend at our centre', icon: 'school-outline' },
];

type Errors = Partial<Record<'hospital_name' | 'contact_person' | 'contact_phone' | 'address' | 'training_type' | 'staff_count' | 'training_mode', string>>;

function Choice<T extends string>({ options, value, onChange, error }: { options: { value: T; label: string; desc: string; icon: keyof typeof Ionicons.glyphMap }[]; value: T | null; onChange: (v: T) => void; error?: string }) {
  return (
    <View style={{ marginBottom: 14, gap: 8 }}>
      {options.map((o) => {
        const on = value === o.value;
        return (
          <Pressable key={o.value} onPress={() => onChange(o.value)} accessibilityRole="radio" accessibilityState={{ checked: on }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radius.sm, borderWidth: on ? 2 : 1, borderColor: on ? colors.primary : error ? colors.danger : colors.border, backgroundColor: on ? colors.primarySoft : colors.surface }}>
            <Ionicons name={o.icon} size={22} color={on ? colors.primary : colors.muted} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14.5, fontWeight: '600', color: colors.text }}>{o.label}</Text>
              <Text style={{ fontSize: 12.5, color: colors.muted, marginTop: 2 }}>{o.desc}</Text>
            </View>
            <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? colors.primary : colors.border} />
          </Pressable>
        );
      })}
      {error && <Text style={{ fontSize: 12, color: colors.danger }}>{error}</Text>}
    </View>
  );
}

const phoneOk = (v: string) => { const digits = v.replace(/\D/g, ''); return /^[+\d\s()-]+$/.test(v.trim()) && digits.length >= 10 && digits.length <= 15; };
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };

export default function NewTrainingRequest() {
  const router = useRouter(); const qc = useQueryClient();
  const { user, profile } = useAuth();
  const [f, setF] = useState({
    hospital_name: profile?.hospital_name || '', contact_person: profile?.contact_person || user?.name || '', contact_phone: user?.phone || '',
    address: profile?.city && !(profile.address || '').toLowerCase().includes(profile.city.toLowerCase()) ? [profile.address, profile.city].filter(Boolean).join(', ') : profile?.address || '', staff_count: '', preferred_date: '', message: '',
  });
  const [type, setType] = useState<TrainingType | null>(null);
  const [mode, setMode] = useState<TrainingMode | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => { setF((p) => ({ ...p, [k]: v })); if (k in errors) setErrors((e) => ({ ...e, [k]: undefined })); };

  const validate = (): Errors => {
    const e: Errors = {};
    if (f.hospital_name.trim().length < 2) e.hospital_name = 'Hospital name is required';
    if (f.contact_person.trim().length < 2) e.contact_person = 'Contact person name is required';
    if (!f.contact_phone.trim()) e.contact_phone = 'Contact number is required';
    else if (!phoneOk(f.contact_phone)) e.contact_phone = 'Enter a valid phone number (10–15 digits)';
    if (f.address.trim().length < 5) e.address = 'Hospital address / location is required';
    if (!type) e.training_type = 'Choose the type of training';
    const n = Number(f.staff_count);
    if (!f.staff_count.trim()) e.staff_count = 'Number of staff is required';
    else if (!Number.isInteger(n) || n < 1 || n > 1000) e.staff_count = 'Enter a whole number between 1 and 1000';
    if (!mode) e.training_mode = 'Choose a training mode';
    return e;
  };

  const submit = async () => {
    const e = validate(); setErrors(e);
    if (Object.values(e).some(Boolean)) { setErr('Please fill in the required fields highlighted below.'); return; }
    setBusy(true); setErr('');
    try {
      const r = await api.post<TrainingRequest>('/customer/training-requests', {
        hospital_name: f.hospital_name.trim(), contact_person: f.contact_person.trim(), contact_phone: f.contact_phone.trim(), address: f.address.trim(),
        training_type: type, staff_count: Number(f.staff_count), training_mode: mode, preferred_date: f.preferred_date || null, message: f.message.trim() || null,
      });
      qc.invalidateQueries({ queryKey: ['training-requests'] }); qc.invalidateQueries({ queryKey: ['notifs'] });
      router.replace(`/training/${r.data.id}?created=1`);
    } catch (ex) { setErr(errMsg(ex)); setBusy(false); }
  };

  return (
    <Screen>
      <Card style={{ backgroundColor: colors.primarySoft, borderColor: colors.primarySoft }}>
        <Row style={{ alignItems: 'flex-start' }}>
          <Ionicons name="school" size={26} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <P bold style={{ color: colors.primary }}>Free staff training by GRUUTO</P>
            <P small style={{ marginTop: 2 }}>Registration is completely free. No booking or payment is created. Our team will call you to confirm the date and schedule.</P>
          </View>
        </Row>
      </Card>
      {err ? <Alert kind="error">{err}</Alert> : null}
      <Card>
        <H2 style={{ marginBottom: 12 }}>Hospital details</H2>
        <Input label="Hospital Name *" value={f.hospital_name} onChangeText={set('hospital_name')} error={errors.hospital_name} placeholder="e.g. City Care Hospital" />
        <Input label="Contact Person Name *" value={f.contact_person} onChangeText={set('contact_person')} error={errors.contact_person} placeholder="Who should we call?" autoComplete="name" />
        <Input label="Contact Number *" value={f.contact_phone} onChangeText={set('contact_phone')} error={errors.contact_phone} keyboardType="phone-pad" placeholder="98765 43210" autoComplete="tel" />
        <Input label="Hospital Address / Location *" value={f.address} onChangeText={set('address')} error={errors.address} multiline placeholder="Building, area, city" style={{ minHeight: 70, textAlignVertical: 'top' }} />
      </Card>
      <Card>
        <H2 style={{ marginBottom: 12 }}>Type of Training Required *</H2>
        <Choice options={TYPES} value={type} onChange={(v) => { setType(v); setErrors((e) => ({ ...e, training_type: undefined })); }} error={errors.training_type} />
        <Input label="Number of Staff to be Trained *" value={f.staff_count} onChangeText={(v) => set('staff_count')(v.replace(/[^\d]/g, ''))} error={errors.staff_count} keyboardType="number-pad" placeholder="e.g. 10" maxLength={4} />
      </Card>
      <Card>
        <H2 style={{ marginBottom: 12 }}>Preferred Training Mode *</H2>
        <Choice options={MODES} value={mode} onChange={(v) => { setMode(v); setErrors((e) => ({ ...e, training_mode: undefined })); }} error={errors.training_mode} />
        <DateField label="Preferred Training Date (optional)" value={f.preferred_date} onChange={set('preferred_date')} minimumDate={today()} placeholder="No preference" hint="GRUUTO will confirm the final date with you." />
        <Input label="Additional Message (optional)" value={f.message} onChangeText={set('message')} multiline maxLength={2000} placeholder="Shift timings, specific topics, number of batches…" style={{ minHeight: 90, textAlignVertical: 'top' }} />
      </Card>
      <Button title="Submit Free Training Request" onPress={submit} loading={busy} />
      <P muted small style={{ textAlign: 'center', marginTop: 10 }}>Free of charge · Separate from staff bookings</P>
    </Screen>
  );
}
