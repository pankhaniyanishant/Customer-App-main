import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api, errMsg } from '../../lib/api';
import { Screen, Card, Button, Input, P, H2, Alert, Row } from '../../components/ui';
import { colors } from '../../lib/theme';
import type { BookingDetail } from '../../lib/types';

export default function ComplaintScreen() {
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const router = useRouter(); const qc = useQueryClient();
  const q = useQuery({ queryKey: ['booking', bookingId], queryFn: () => api.get(`/customer/bookings/${bookingId}`).then((r) => r.data as BookingDetail) });
  const [subject, setSubject] = useState(''); const [description, setDescription] = useState(''); const [workerId, setWorkerId] = useState<number | null>(null);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (subject.trim().length < 3 || description.trim().length < 5) { setErr('Please add a subject and a short description.'); return; }
    setBusy(true); setErr('');
    try { await api.post('/customer/complaints', { booking_id: Number(bookingId), worker_id: workerId, subject, description }); qc.invalidateQueries({ queryKey: ['booking', bookingId] }); router.back(); }
    catch (e) { setErr(errMsg(e)); setBusy(false); }
  };
  const workers = (q.data?.assignments || []).filter((a) => ['accepted', 'checked_in', 'completed'].includes(a.status));
  return (
    <Screen>
      {err ? <Alert kind="error">{err}</Alert> : null}
      <Card>
        <H2 style={{ marginBottom: 4 }}>Booking #{bookingId}</H2>
        <P muted small style={{ marginBottom: 14 }}>Our team reviews every complaint and will update you in the app.</P>
        {workers.length > 0 && <View style={{ marginBottom: 14 }}>
          <P bold style={{ marginBottom: 6 }}>About a specific worker? (optional)</P>
          <Row style={{ flexWrap: 'wrap' }}>
            {workers.map((w) => <Pressable key={w.id} onPress={() => setWorkerId(workerId === w.worker_id ? null : w.worker_id)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: workerId === w.worker_id ? colors.primary : colors.border, backgroundColor: workerId === w.worker_id ? colors.primarySoft : colors.surface }}><P small>{w.worker_name}</P></Pressable>)}
          </Row>
        </View>}
        <Input label="Subject" value={subject} onChangeText={setSubject} placeholder="e.g. Worker arrived late" />
        <Input label="Details" value={description} onChangeText={setDescription} multiline placeholder="Describe what happened" style={{ minHeight: 110, textAlignVertical: 'top' }} />
        <Button title="Submit complaint" onPress={submit} loading={busy} />
      </Card>
    </Screen>
  );
}
