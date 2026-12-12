import React from 'react';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { useT } from '../../lib/i18n';
import { dateTime, dateOnly } from '../../lib/format';
import { Screen, Card, Button, P, Badge, Row, Empty, Loading } from '../../components/ui';
import type { TrainingRequest } from '../../lib/types';

export default function TrainingList() {
  const router = useRouter();
  const { t } = useT();
  const q = useQuery({ queryKey: ['training-requests'], queryFn: () => api.get('/customer/training-requests').then((r) => r.data.data as TrainingRequest[]) });
  return (
    <Screen refreshing={q.isFetching && !q.isLoading} onRefresh={() => q.refetch()}>
      <Button title={t('home.requestTraining')} onPress={() => router.push('/training/new')} style={{ marginBottom: 14 }} />
      {q.isLoading ? <Loading /> : !q.data?.length ? <Empty title={t('tr.none')} body={t('tr.noneSub')} /> : q.data.map((tr) => (
        <Card key={tr.id} onPress={() => router.push(`/training/${tr.id}`)}>
          <Row between><P bold style={{ flex: 1 }}>#{tr.id} · {tr.training_type_label}</P><Badge status={tr.status} label={tr.status_label} /></Row>
          <P small style={{ marginTop: 4 }}>{tr.staff_count} · {tr.training_mode_label}</P>
          <P muted small style={{ marginTop: 4 }}>
            {tr.status === 'training_scheduled' && tr.scheduled_at ? dateTime(tr.scheduled_at) : tr.preferred_date ? dateOnly(tr.preferred_date + 'T00:00:00') : dateTime(tr.created_at)}
          </P>
        </Card>
      ))}
    </Screen>
  );
}
