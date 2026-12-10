import React from 'react';
import { View, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { api, errMsg } from '../../lib/api';
import { dateOnly, dateTime } from '../../lib/format';
import { colors } from '../../lib/theme';
import { Screen, Card, Button, P, H2, Badge, KV, Loading, Alert, Row } from '../../components/ui';
import type { TrainingRequest, TrainingStatus } from '../../lib/types';

const STEPS: { key: TrainingStatus; label: string; hint: string }[] = [
  { key: 'pending', label: 'Request received', hint: 'Waiting for the GRUUTO team to call you' },
  { key: 'contacted', label: 'Contacted', hint: 'GRUUTO has spoken with your contact person' },
  { key: 'approved', label: 'Approved', hint: 'Training approved, schedule being finalised' },
  { key: 'training_scheduled', label: 'Training scheduled', hint: 'Date and time confirmed' },
  { key: 'training_completed', label: 'Training completed', hint: 'Your staff have been trained' },
];

export default function TrainingDetail() {
  const { id, created } = useLocalSearchParams<{ id: string; created?: string }>();
  const router = useRouter();
  const q = useQuery({ queryKey: ['training-requests', id], queryFn: () => api.get(`/customer/training-requests/${id}`).then((r) => r.data as TrainingRequest) });
  if (q.isLoading) return <Loading />;
  if (q.isError || !q.data) return <Screen><Alert kind="error">{errMsg(q.error)}</Alert></Screen>;
  const t = q.data;
  const rejected = t.status === 'rejected';
  const idx = STEPS.findIndex((s) => s.key === t.status);
  return (
    <Screen refreshing={q.isFetching && !q.isLoading} onRefresh={() => q.refetch()}>
      {created === '1' && (
        <Card style={{ backgroundColor: colors.successSoft, borderColor: colors.success, alignItems: 'center', paddingVertical: 22 }}>
          <Ionicons name="checkmark-circle" size={48} color={colors.success} />
          <Text style={{ fontSize: 18, fontWeight: '700', color: colors.primary, marginTop: 6, textAlign: 'center' }}>Request submitted!</Text>
          <P style={{ textAlign: 'center', marginTop: 6 }}>Thank you. Your free staff training request <Text style={{ fontWeight: '700' }}>#{t.id}</Text> has been sent to GRUUTO. Our team will call <Text style={{ fontWeight: '700' }}>{t.contact_person}</Text> on <Text style={{ fontWeight: '700' }}>{t.contact_phone}</Text> to confirm the date and schedule.</P>
          <P muted small style={{ textAlign: 'center', marginTop: 8 }}>No payment is required.</P>
        </Card>
      )}
      <Card>
        <Row between><H2>Training request #{t.id}</H2><Badge status={t.status} label={t.status_label} /></Row>
        <P muted small style={{ marginTop: 4 }}>Submitted {dateTime(t.created_at)}</P>
        {t.status === 'training_scheduled' && t.scheduled_at && (
          <View style={{ backgroundColor: colors.accentSoft, borderRadius: 8, padding: 12, marginTop: 12 }}>
            <P small style={{ color: '#b24e00' }}>Confirmed training schedule</P>
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#b24e00', marginTop: 2 }}>{dateOnly(t.scheduled_at)} · {new Date(t.scheduled_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</Text>
          </View>
        )}
        {rejected && <Alert kind="error">This request could not be accommodated. Please contact GRUUTO for more details or submit a new request.</Alert>}
      </Card>
      {!rejected && (
        <Card>
          <H2 style={{ marginBottom: 10 }}>Progress</H2>
          {STEPS.map((s, i) => {
            const done = i <= idx; const current = i === idx;
            return (
              <Row key={s.key} style={{ alignItems: 'flex-start', marginBottom: i === STEPS.length - 1 ? 0 : 10 }}>
                <Ionicons name={done ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={done ? colors.success : colors.border} />
                <View style={{ flex: 1 }}>
                  <P bold={current} style={{ color: done ? colors.text : colors.muted }}>{s.label}</P>
                  {current && <P muted small>{s.hint}</P>}
                </View>
              </Row>
            );
          })}
        </Card>
      )}
      <Card>
        <H2 style={{ marginBottom: 6 }}>Details</H2>
        <KV k="Hospital" v={t.hospital_name} />
        <KV k="Contact person" v={t.contact_person} />
        <KV k="Contact number" v={t.contact_phone} />
        <KV k="Address" v={t.address} />
        <KV k="Training" v={t.training_type_label} />
        <KV k="Staff to train" v={String(t.staff_count)} />
        <KV k="Mode" v={t.training_mode_label} />
        <KV k="Preferred date" v={t.preferred_date ? dateOnly(t.preferred_date + 'T00:00:00') : 'No preference'} />
        <KV k="Fee" v="Free" />
        {t.message ? <View style={{ marginTop: 8 }}><P muted small>Your message</P><P>{t.message}</P></View> : null}
      </Card>
      <Button title="View all my training requests" variant="secondary" onPress={() => router.replace('/training')} />
      {created === '1' && <Button title="Back to home" variant="ghost" onPress={() => router.replace('/(tabs)')} style={{ marginTop: 6 }} />}
    </Screen>
  );
}
