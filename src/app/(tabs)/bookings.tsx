import React, { useState, useEffect } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { useT } from '../../lib/i18n';
import { Screen, Segmented, Empty, Loading, Button } from '../../components/ui';
import { BookingRow } from './index';
import type { Booking } from '../../lib/types';

type Tab = 'upcoming' | 'past' | 'unpaid';
const PARAMS: Record<Tab, Record<string, string>> = {
  upcoming: { status: 'pending,partially_assigned,confirmed,in_progress', order: 'asc' },
  past: { status: 'completed,cancelled', order: 'desc' },
  unpaid: { status: 'completed,cancelled', order: 'desc' },
};

export default function Bookings() {
  const router = useRouter();
  const { t } = useT();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<Tab>('upcoming');
  useEffect(() => { if (params.tab === 'unpaid' || params.tab === 'past') setTab(params.tab); }, [params.tab]);
  const q = useQuery({ queryKey: ['bookings', tab], queryFn: () => api.get('/customer/bookings', { params: { ...PARAMS[tab], limit: 50 } }).then((r) => r.data.data as Booking[]) });
  const rows = (q.data || []).filter((b) => tab !== 'unpaid' || (b.payment_status === 'unpaid' && (b.status === 'completed' || Number(b.cancellation_fee) > 0)));
  return (
    <Screen refreshing={q.isFetching && !q.isLoading} onRefresh={() => q.refetch()}>
      <Segmented value={tab} onChange={setTab} options={[{ value: 'upcoming', label: t('bookings.upcoming') }, { value: 'past', label: t('bookings.past') }, { value: 'unpaid', label: t('bookings.unpaid') }]} />
      {q.isLoading ? <Loading /> : rows.length === 0 ? (
        <Empty title={tab === 'upcoming' ? t('bookings.noUpcoming') : tab === 'unpaid' ? t('bookings.nothingToPay') : t('bookings.noPast')} body={tab === 'upcoming' ? t('bookings.noUpcomingBody') : undefined}
          action={tab === 'upcoming' ? <Button title={t('home.bookWorkers')} onPress={() => router.push('/booking/new')} /> : undefined} />
      ) : rows.map((b) => <BookingRow key={b.id} b={b} onPress={() => router.push(`/booking/${b.id}`)} />)}
    </Screen>
  );
}
