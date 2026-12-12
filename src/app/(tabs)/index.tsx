import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { useT } from '../../lib/i18n';
import { money, dateTime } from '../../lib/format';
import { colors } from '../../lib/theme';
import { Screen, Card, Button, H1, H2, P, Badge, Row, Stat, Empty } from '../../components/ui';
import type { Booking } from '../../lib/types';

export default function Home() {
  const router = useRouter();
  const profile = useAuth((s) => s.profile);
  const { t } = useT();
  const dash = useQuery({ queryKey: ['dashboard'], queryFn: () => api.get('/customer/dashboard').then((r) => r.data) });
  const upcoming = useQuery({ queryKey: ['bookings', 'upcoming-home'], queryFn: () => api.get('/customer/bookings', { params: { status: 'pending,partially_assigned,confirmed,in_progress', order: 'asc', limit: 5 } }).then((r) => r.data.data as Booking[]) });
  const notifs = useQuery({ queryKey: ['notifs'], queryFn: () => api.get('/notifications?limit=1').then((r) => r.data), refetchInterval: 30000 });
  const refresh = () => { dash.refetch(); upcoming.refetch(); notifs.refetch(); };
  const d = dash.data;
  return (
    <Screen refreshing={dash.isFetching && !dash.isLoading} onRefresh={refresh}>
      <Row between style={{ marginBottom: 14 }}>
        <View style={{ flex: 1 }}><P muted small>{t('home.welcome')}</P><H1>{profile?.hospital_name || t('home.hospitalFallback')}</H1></View>
        <Pressable onPress={() => router.push('/notifications')} style={{ padding: 8 }}>
          <Ionicons name="notifications-outline" size={26} color={colors.text} />
          {!!notifs.data?.unread && <View style={{ position: 'absolute', top: 4, right: 4, backgroundColor: colors.accent, borderRadius: 9, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>{notifs.data.unread}</Text></View>}
        </Pressable>
      </Row>
      <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary }}>
        <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>{t('home.heroTitle')}</Text>
        <Text style={{ color: '#bfe8d4', marginTop: 4, marginBottom: 14 }}>{t('home.heroBody')}</Text>
        <Button title={t('home.bookWorkers')} variant="secondary" onPress={() => router.push('/booking/new')} />
      </Card>
      <Card style={{ borderColor: colors.accent, borderWidth: 1.5 }}>
        <Row style={{ alignItems: 'flex-start' }}>
          <View style={{ backgroundColor: colors.accentSoft, borderRadius: 22, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="school-outline" size={24} color={colors.accent} /></View>
          <View style={{ flex: 1 }}>
            <Row><P bold style={{ fontSize: 16 }}>{t('home.trainingTitle')}</P><View style={{ backgroundColor: colors.accent, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 }}><Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>{t('common.free')}</Text></View></Row>
            <P muted small style={{ marginTop: 2 }}>{t('home.trainingBody')}</P>
          </View>
        </Row>
        <Button title={t('home.requestTraining')} variant="accent" onPress={() => router.push('/training/new')} style={{ marginTop: 12 }} />
        <Pressable onPress={() => router.push('/training')} style={{ alignSelf: 'center', marginTop: 10 }}><P small style={{ color: colors.primary, fontWeight: '600' }}>{t('home.myTrainingRequests')}</P></Pressable>
      </Card>
      <Row style={{ gap: 10, marginBottom: 12 }}>
        <Stat label={t('home.upcoming')} value={d?.upcoming ?? '–'} />
        <Stat label={t('home.inProgress')} value={d?.active ?? '–'} tone={colors.info} />
        <Stat label={t('home.toPay')} value={d?.unpaid ?? '–'} tone={d?.unpaid ? colors.accent : undefined} />
      </Row>
      {!!d?.unpaid && <Card onPress={() => router.push('/(tabs)/bookings?tab=unpaid')} style={{ backgroundColor: colors.accentSoft, borderColor: colors.accentSoft }}><Row between><P bold style={{ color: '#b24e00' }}>{t('home.unpaidBanner', { count: d.unpaid })}</P><Ionicons name="chevron-forward" color="#b24e00" size={18} /></Row></Card>}
      <Row between style={{ marginTop: 6, marginBottom: 8 }}><H2>{t('home.upcomingBookings')}</H2><Pressable onPress={() => router.push('/(tabs)/bookings')}><P small style={{ color: colors.primary, fontWeight: '600' }}>{t('home.seeAll')}</P></Pressable></Row>
      {upcoming.data?.length === 0 && <Empty title={t('home.noUpcoming')} body={t('home.noUpcomingSub')} />}
      {upcoming.data?.map((b) => <BookingRow key={b.id} b={b} onPress={() => router.push(`/booking/${b.id}`)} />)}
      <P muted small style={{ textAlign: 'center', marginTop: 10 }}>{t('home.totalSpent', { amount: money(d?.total_spent) })}</P>
    </Screen>
  );
}

export function BookingRow({ b, onPress }: { b: Booking; onPress: () => void }) {
  const { t } = useT();
  return (
    <Card onPress={onPress}>
      <Row between><P bold>#{b.id} · {b.workers_required} · {b.duration_hours}h</P><Badge status={b.status} /></Row>
      <P muted small style={{ marginTop: 4 }}>{dateTime(b.scheduled_start)}</P>
      <Row between style={{ marginTop: 8 }}>
        <P small>{t('home.confirmedCount', { accepted: b.workers_accepted ?? 0, required: b.workers_required })}{b.workers_offered ? ` · ${t('home.pendingCount', { count: b.workers_offered })}` : ''}</P>
        <Row><P small bold>{money(b.total_amount)}</P>{['completed', 'cancelled'].includes(b.status) && <Badge status={b.payment_status} />}</Row>
      </Row>
    </Card>
  );
}
