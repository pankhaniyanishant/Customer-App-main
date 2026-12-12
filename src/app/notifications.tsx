import React, { useEffect } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useT } from '../lib/i18n';
import { dateTime } from '../lib/format';
import { colors } from '../lib/theme';
import { Screen, Card, P, Empty, Loading, Row } from '../components/ui';

interface Notif { id: number; title: string; body: string; is_read: number; created_at: string; data: { booking_id?: number; training_request_id?: number } }

export default function Notifications() {
  const router = useRouter(); const qc = useQueryClient();
  const { t } = useT();
  const q = useQuery({ queryKey: ['notifs', 'list'], queryFn: () => api.get('/notifications?limit=50').then((r) => r.data.data as Notif[]) });
  useEffect(() => { api.post('/notifications/read', {}).then(() => qc.invalidateQueries({ queryKey: ['notifs'] })).catch(() => {}); }, []);
  return (
    <Screen refreshing={q.isFetching && !q.isLoading} onRefresh={() => q.refetch()}>
      {q.isLoading ? <Loading /> : q.data?.length === 0 ? <Empty title={t('notif.none')} body={t('notif.noneSub')} /> : q.data?.map((n) => (
        <Card key={n.id} onPress={n.data?.training_request_id ? () => router.push(`/training/${n.data.training_request_id}`) : n.data?.booking_id ? () => router.push(`/booking/${n.data.booking_id}`) : undefined} style={{ borderLeftWidth: 3, borderLeftColor: n.is_read ? colors.border : colors.primary }}>
          <Row between><P bold style={{ flex: 1 }}>{n.title}</P><P muted small>{dateTime(n.created_at)}</P></Row>
          <View style={{ marginTop: 4 }}><P muted>{n.body}</P></View>
        </Card>
      ))}
    </Screen>
  );
}
