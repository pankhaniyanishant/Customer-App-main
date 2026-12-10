import React from 'react';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { dateTime, dateOnly } from '../../lib/format';
import { Screen, Card, Button, P, Badge, Row, Empty, Loading } from '../../components/ui';
import type { TrainingRequest } from '../../lib/types';

export default function TrainingList() {
  const router = useRouter();
  const q = useQuery({ queryKey: ['training-requests'], queryFn: () => api.get('/customer/training-requests').then((r) => r.data.data as TrainingRequest[]) });
  return (
    <Screen refreshing={q.isFetching && !q.isLoading} onRefresh={() => q.refetch()}>
      <Button title="Request Free Staff Training" onPress={() => router.push('/training/new')} style={{ marginBottom: 14 }} />
      {q.isLoading ? <Loading /> : !q.data?.length ? <Empty title="No training requests yet" body="Request free housekeeping or basic patient care training for your hospital staff." /> : q.data.map((t) => (
        <Card key={t.id} onPress={() => router.push(`/training/${t.id}`)}>
          <Row between><P bold style={{ flex: 1 }}>#{t.id} · {t.training_type_label}</P><Badge status={t.status} label={t.status_label} /></Row>
          <P small style={{ marginTop: 4 }}>{t.staff_count} staff · {t.training_mode_label}</P>
          <P muted small style={{ marginTop: 4 }}>
            {t.status === 'training_scheduled' && t.scheduled_at ? `Scheduled: ${dateTime(t.scheduled_at)}` : t.preferred_date ? `Preferred: ${dateOnly(t.preferred_date + 'T00:00:00')}` : `Submitted ${dateTime(t.created_at)}`}
          </P>
        </Card>
      ))}
    </Screen>
  );
}
