import React from 'react';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useT } from '../lib/i18n';
import { money, dateTime } from '../lib/format';
import { Screen, Card, P, Empty, Loading, Row, Badge } from '../components/ui';
import type { Payment } from '../lib/types';

export default function Payments() {
  const router = useRouter();
  const { t } = useT();
  const q = useQuery({ queryKey: ['payments'], queryFn: () => api.get('/customer/payments?limit=100').then((r) => r.data.data as Payment[]) });
  return (
    <Screen refreshing={q.isFetching && !q.isLoading} onRefresh={() => q.refetch()}>
      {q.isLoading ? <Loading /> : q.data?.length === 0 ? <Empty title={t('pay.none')} body={t('pay.noneSub')} /> : q.data?.map((p) => (
        <Card key={p.id} onPress={() => router.push(`/booking/${p.booking_id}`)}>
          <Row between><P bold>{t('bdet.title', { id: p.booking_id })}</P><Badge status={p.status} /></Row>
          <Row between style={{ marginTop: 6 }}><P muted small>{dateTime(p.paid_at || p.created_at)} · {p.provider}{p.method ? ` · ${p.method}` : ''}</P><P bold>{money(p.amount)}</P></Row>
        </Card>
      ))}
    </Screen>
  );
}
