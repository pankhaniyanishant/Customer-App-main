import React from 'react';
import { View, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { api, errMsg } from '../../lib/api';
import { useT } from '../../lib/i18n';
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
  const { t } = useT();
  const q = useQuery({ queryKey: ['training-requests', id], queryFn: () => api.get(`/customer/training-requests/${id}`).then((r) => r.data as TrainingRequest) });
  if (q.isLoading) return <Loading />;
  if (q.isError || !q.data) return <Screen><Alert kind="error">{errMsg(q.error)}</Alert></Screen>;
  const tr = q.data;
  const rejected = tr.status === 'rejected';
  const idx = STEPS.findIndex((s) => s.key === tr.status);
  return (
    <Screen refreshing={q.isFetching && !q.isLoading} onRefresh={() => q.refetch()}>
      {created === '1' && (
        <Card style={{ backgroundColor: colors.successSoft, borderColor: colors.success, alignItems: 'center', paddingVertical: 22 }}>
          <Ionicons name="checkmark-circle" size={48} color={colors.success} />
          <Text style={{ fontSize: 18, fontWeight: '700', color: colors.primary, marginTop: 6, textAlign: 'center' }}>{t('tr.submittedTitle')}</Text>
          <P style={{ textAlign: 'center', marginTop: 6 }}>#{tr.id} · {tr.contact_person} ({tr.contact_phone})</P>
        </Card>
      )}
      <Card>
        <Row between><H2>#{tr.id}</H2><Badge status={tr.status} label={tr.status_label} /></Row>
        <P muted small style={{ marginTop: 4 }}>{dateTime(tr.created_at)}</P>
        {tr.status === 'training_scheduled' && tr.scheduled_at && (
          <View style={{ backgroundColor: colors.accentSoft, borderRadius: 8, padding: 12, marginTop: 12 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#b24e00', marginTop: 2 }}>{dateOnly(tr.scheduled_at)} · {new Date(tr.scheduled_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</Text>
          </View>
        )}
        {rejected && <Alert kind="error">Rejected</Alert>}
      </Card>
      {!rejected && (
        <Card>
          <H2 style={{ marginBottom: 10 }}>{t('tr.progress')}</H2>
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
        <H2 style={{ marginBottom: 6 }}>{t('tr.details')}</H2>
        <KV k={t('auth.hospitalName')} v={tr.hospital_name} />
        <KV k={t('auth.contactPerson')} v={tr.contact_person} />
        <KV k={t('auth.phone')} v={tr.contact_phone} />
        <KV k={t('auth.address')} v={tr.address} />
        <KV k={t('tr.typeReq')} v={tr.training_type_label} />
        <KV k={t('tr.staffCountReq')} v={String(tr.staff_count)} />
        <KV k={t('tr.modeReq')} v={tr.training_mode_label} />
        <KV k={t('tr.prefDate')} v={tr.preferred_date ? dateOnly(tr.preferred_date + 'T00:00:00') : '—'} />
        <KV k={t('tr.fee')} v={t('tr.freeLabel')} />
        {tr.message ? <View style={{ marginTop: 8 }}><P>{tr.message}</P></View> : null}
      </Card>
      <Button title={t('tr.viewAll')} variant="secondary" onPress={() => router.replace('/training')} />
      {created === '1' && <Button title={t('tr.backHome')} variant="ghost" onPress={() => router.replace('/(tabs)')} style={{ marginTop: 6 }} />}
    </Screen>
  );
}
