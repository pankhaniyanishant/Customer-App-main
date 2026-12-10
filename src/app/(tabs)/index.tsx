import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { money, dateTime } from '../../lib/format';
import { colors } from '../../lib/theme';
import { Screen, Card, Button, H1, H2, P, Badge, Row, Stat, Empty } from '../../components/ui';
import type { Booking } from '../../lib/types';

export default function Home() {
  const router = useRouter();
  const profile = useAuth((s) => s.profile);
  const dash = useQuery({ queryKey: ['dashboard'], queryFn: () => api.get('/customer/dashboard').then((r) => r.data) });
  const upcoming = useQuery({ queryKey: ['bookings', 'upcoming-home'], queryFn: () => api.get('/customer/bookings', { params: { status: 'pending,partially_assigned,confirmed,in_progress', order: 'asc', limit: 5 } }).then((r) => r.data.data as Booking[]) });
  const notifs = useQuery({ queryKey: ['notifs'], queryFn: () => api.get('/notifications?limit=1').then((r) => r.data), refetchInterval: 30000 });
  const refresh = () => { dash.refetch(); upcoming.refetch(); notifs.refetch(); };
  const d = dash.data;
  return (
    <Screen refreshing={dash.isFetching && !dash.isLoading} onRefresh={refresh}>
      <Row between style={{ marginBottom: 14 }}>
        <View style={{ flex: 1 }}><P muted small>Welcome</P><H1>{profile?.hospital_name || 'Hospital'}</H1></View>
        <Pressable onPress={() => router.push('/notifications')} style={{ padding: 8 }}>
          <Ionicons name="notifications-outline" size={26} color={colors.text} />
          {!!notifs.data?.unread && <View style={{ position: 'absolute', top: 4, right: 4, backgroundColor: colors.accent, borderRadius: 9, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>{notifs.data.unread}</Text></View>}
        </Pressable>
      </Row>
      <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary }}>
        <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>Need housekeeping staff?</Text>
        <Text style={{ color: '#bfe8d4', marginTop: 4, marginBottom: 14 }}>Book one or more verified workers. Nearby available workers are assigned automatically.</Text>
        <Button title="Book workers" variant="secondary" onPress={() => router.push('/booking/new')} />
      </Card>
      <Card style={{ borderColor: colors.accent, borderWidth: 1.5 }}>
        <Row style={{ alignItems: 'flex-start' }}>
          <View style={{ backgroundColor: colors.accentSoft, borderRadius: 22, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="school-outline" size={24} color={colors.accent} /></View>
          <View style={{ flex: 1 }}>
            <Row><P bold style={{ fontSize: 16 }}>Free Staff Training</P><View style={{ backgroundColor: colors.accent, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 }}><Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>FREE</Text></View></Row>
            <P muted small style={{ marginTop: 2 }}>Train your own staff in hospital housekeeping & basic patient care, on-site or at the GRUUTO Training Centre.</P>
          </View>
        </Row>
        <Button title="Request Free Staff Training" variant="accent" onPress={() => router.push('/training/new')} style={{ marginTop: 12 }} />
        <Pressable onPress={() => router.push('/training')} style={{ alignSelf: 'center', marginTop: 10 }}><P small style={{ color: colors.primary, fontWeight: '600' }}>My training requests</P></Pressable>
      </Card>
      <Row style={{ gap: 10, marginBottom: 12 }}>
        <Stat label="Upcoming" value={d?.upcoming ?? '–'} />
        <Stat label="In progress" value={d?.active ?? '–'} tone={colors.info} />
        <Stat label="To pay" value={d?.unpaid ?? '–'} tone={d?.unpaid ? colors.accent : undefined} />
      </Row>
      {!!d?.unpaid && <Card onPress={() => router.push('/(tabs)/bookings?tab=unpaid')} style={{ backgroundColor: colors.accentSoft, borderColor: colors.accentSoft }}><Row between><P bold style={{ color: '#b24e00' }}>{d.unpaid} completed booking(s) awaiting payment</P><Ionicons name="chevron-forward" color="#b24e00" size={18} /></Row></Card>}
      <Row between style={{ marginTop: 6, marginBottom: 8 }}><H2>Upcoming bookings</H2><Pressable onPress={() => router.push('/(tabs)/bookings')}><P small style={{ color: colors.primary, fontWeight: '600' }}>See all</P></Pressable></Row>
      {upcoming.data?.length === 0 && <Empty title="No upcoming bookings" body="Your next bookings will appear here." />}
      {upcoming.data?.map((b) => <BookingRow key={b.id} b={b} onPress={() => router.push(`/booking/${b.id}`)} />)}
      <P muted small style={{ textAlign: 'center', marginTop: 10 }}>Total spent so far: {money(d?.total_spent)}</P>
    </Screen>
  );
}

export function BookingRow({ b, onPress }: { b: Booking; onPress: () => void }) {
  return (
    <Card onPress={onPress}>
      <Row between><P bold>#{b.id} · {b.workers_required} worker{b.workers_required > 1 ? 's' : ''} · {b.duration_hours}h</P><Badge status={b.status} /></Row>
      <P muted small style={{ marginTop: 4 }}>{dateTime(b.scheduled_start)}</P>
      <Row between style={{ marginTop: 8 }}>
        <P small>{b.workers_accepted}/{b.workers_required} confirmed{b.workers_offered ? ` · ${b.workers_offered} pending` : ''}</P>
        <Row><P small bold>{money(b.total_amount)}</P>{['completed', 'cancelled'].includes(b.status) && <Badge status={b.payment_status} />}</Row>
      </Row>
    </Card>
  );
}
