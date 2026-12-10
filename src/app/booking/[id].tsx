import React, { useState } from 'react';
import { View, Text, Alert as RNAlert, Linking, Modal, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { api, errMsg } from '../../lib/api';
import { money, dateTime, timeOnly, dateOnly } from '../../lib/format';
import { colors } from '../../lib/theme';
import { Screen, Card, Button, P, H2, KV, Row, Badge, Loading, Alert, Stars, Input, Empty } from '../../components/ui';
import type { BookingDetail, Assignment } from '../../lib/types';

export default function BookingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['booking', id], queryFn: () => api.get(`/customer/bookings/${id}`).then((r) => r.data as BookingDetail), refetchInterval: 15000 });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [rateFor, setRateFor] = useState<Assignment | null>(null);
  const refresh = () => { q.refetch(); qc.invalidateQueries({ queryKey: ['bookings'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); };

  if (q.isLoading || !q.data) return <Loading />;
  const b = q.data;
  const accepted = b.assignments.filter((a) => ['accepted', 'checked_in', 'completed'].includes(a.status));
  const offered = b.assignments.filter((a) => a.status === 'offered');
  const canCancel = ['pending', 'partially_assigned', 'confirmed'].includes(b.status);
  const amountDue = b.status === 'completed' ? Number(b.total_amount) : b.status === 'cancelled' ? Number(b.cancellation_fee) : 0;
  const needsPayment = amountDue > 0 && b.payment_status === 'unpaid';

  const cancel = () => RNAlert.alert('Cancel booking?', 'Assigned workers will be notified. A late-cancellation fee may apply.', [
    { text: 'Keep booking', style: 'cancel' },
    { text: 'Cancel booking', style: 'destructive', onPress: async () => { setBusy(true); try { await api.post(`/customer/bookings/${b.id}/cancel`, {}); refresh(); } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); } } },
  ]);

  const pay = async () => {
    setBusy(true); setErr('');
    try {
      const init = await api.post(`/customer/bookings/${b.id}/pay`);
      const { payment_id, checkout, amount, currency } = init.data;
      if (checkout?.type === 'mock') {
        // Development gateway: confirm immediately. Replace with the Razorpay/Stripe SDK flow when the gateway is finalised.
        await api.post(`/customer/payments/${payment_id}/confirm`, {});
        RNAlert.alert('Payment successful', `${money(amount, currency)} paid. Thank you!`);
      } else {
        RNAlert.alert('Payment gateway', `Gateway "${checkout?.type}" requires its native SDK. Order ${init.data.order_id} created; complete it in the gateway UI, then confirm.`);
      }
      refresh();
    } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  };

  const statusText: Record<string, string> = {
    pending: 'We are finding available workers near you. You will be notified as they accept.',
    partially_assigned: `${accepted.length} of ${b.workers_required} workers confirmed. Still looking for the rest.`,
    confirmed: 'All workers confirmed. They will check in when they arrive.',
    in_progress: 'Work is in progress.',
    completed: needsPayment ? 'Work completed. Please make the payment to close this booking.' : 'Completed and paid. Thank you!',
    cancelled: `Cancelled${b.cancelled_by ? ` by ${b.cancelled_by}` : ''}.${b.cancel_reason ? ` Reason: ${b.cancel_reason}` : ''}`,
  };

  return (
    <Screen refreshing={q.isFetching && !q.isLoading} onRefresh={refresh}>
      {err ? <Alert kind="error">{err}</Alert> : null}
      <Card>
        <Row between><H2>Booking #{b.id}</H2><Badge status={b.status} /></Row>
        <P muted style={{ marginTop: 6 }}>{statusText[b.status]}</P>
        <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 12 }} />
        <KV k="Date" v={dateOnly(b.scheduled_start)} />
        <KV k="Time" v={`${timeOnly(b.scheduled_start)} – ${timeOnly(b.scheduled_end)} (${b.duration_hours}h)`} />
        <KV k="Workers" v={`${accepted.length} / ${b.workers_required} confirmed${offered.length ? ` · ${offered.length} pending` : ''}`} />
        <KV k="Location" v={b.address} />
        {b.notes ? <KV k="Notes" v={b.notes} /> : null}
      </Card>

      {needsPayment && (
        <Card style={{ borderColor: colors.accent, backgroundColor: colors.accentSoft }}>
          <Row between><View><P bold style={{ color: '#b24e00' }}>Payment due</P><Text style={{ fontSize: 22, fontWeight: '700', color: '#b24e00' }}>{money(amountDue)}</Text></View><Button title="Pay now" variant="accent" onPress={pay} loading={busy} /></Row>
          {b.status === 'cancelled' && <P small style={{ color: '#b24e00', marginTop: 6 }}>Late cancellation fee.</P>}
        </Card>
      )}

      <Card>
        <H2 style={{ marginBottom: 10 }}>Assigned workers</H2>
        {accepted.length === 0 && offered.length === 0 && <Empty title="No workers yet" body="Offers are being sent to nearby workers." />}
        {accepted.map((a) => (
          <View key={a.id} style={{ paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border }}>
            <Row between>
              <View style={{ flex: 1 }}><P bold>{a.worker_name}</P><P muted small>★ {Number(a.rating_avg).toFixed(1)} · {a.jobs_completed} jobs{a.distance_km != null ? ` · ${a.distance_km} km away` : ''}</P></View>
              <Badge status={a.status} />
            </Row>
            <Row style={{ marginTop: 8, gap: 10 }}>
              {a.worker_phone && <Button small variant="secondary" title="Call" onPress={() => Linking.openURL(`tel:${a.worker_phone}`)} />}
              {a.check_in_at && <P small muted>In {timeOnly(a.check_in_at)}{a.check_out_at ? ` · Out ${timeOnly(a.check_out_at)}` : ''}</P>}
              {a.status === 'completed' && (a.rated ? <P small style={{ color: colors.success }}>Rated ✓</P> : <Button small title="Rate" onPress={() => setRateFor(a)} />)}
            </Row>
          </View>
        ))}
        {offered.length > 0 && <P muted small style={{ marginTop: 8 }}>{offered.length} worker(s) have been offered this job and have not responded yet.</P>}
      </Card>

      <Card>
        <H2 style={{ marginBottom: 6 }}>Payment summary</H2>
        <KV k={`${b.workers_required} × ${b.duration_hours}h × ${money(b.hourly_rate)}`} v={money(b.subtotal)} />
        <KV k={`Platform fee (${b.platform_fee_percent}%, included)`} v={money(b.platform_fee)} />
        <KV k="Total" v={<P bold>{money(b.total_amount)}</P>} />
        {Number(b.cancellation_fee) > 0 && <KV k="Cancellation fee" v={money(b.cancellation_fee)} />}
        <KV k="Payment status" v={<Badge status={b.payment_status} />} />
        {b.payment?.paid_at && <KV k="Paid on" v={dateTime(b.payment.paid_at)} />}
      </Card>

      {b.complaints.length > 0 && <Card><H2 style={{ marginBottom: 6 }}>Complaints</H2>{b.complaints.map((c) => <Row key={c.id} between style={{ paddingVertical: 6 }}><P style={{ flex: 1 }}>{c.subject}</P><Badge status={c.status} /></Row>)}</Card>}

      <Row style={{ gap: 10 }}>
        {canCancel && <Button title="Cancel booking" variant="danger" onPress={cancel} loading={busy} style={{ flex: 1 }} />}
        {['in_progress', 'completed', 'cancelled'].includes(b.status) && <Button title="Raise a complaint" variant="secondary" onPress={() => router.push(`/complaint/${b.id}`)} style={{ flex: 1 }} />}
      </Row>

      {rateFor && <RateModal a={rateFor} bookingId={b.id} onClose={() => setRateFor(null)} onDone={() => { setRateFor(null); refresh(); }} />}
    </Screen>
  );
}

function RateModal({ a, bookingId, onClose, onDone }: { a: Assignment; bookingId: number; onClose: () => void; onDone: () => void }) {
  const [stars, setStars] = useState(5); const [comment, setComment] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const submit = async () => { setBusy(true); try { await api.post(`/customer/bookings/${bookingId}/assignments/${a.id}/rate`, { stars, comment: comment || undefined }); onDone(); } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); } };
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'center', padding: 20 }} onPress={onClose}>
        <Pressable style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 20 }} onPress={() => {}}>
          <Row between><H2>Rate {a.worker_name}</H2><Pressable onPress={onClose}><Ionicons name="close" size={22} /></Pressable></Row>
          {err ? <Alert kind="error">{err}</Alert> : null}
          <View style={{ alignItems: 'center', marginVertical: 16 }}><Stars value={stars} onChange={setStars} size={36} /></View>
          <Input placeholder="Optional comment" value={comment} onChangeText={setComment} multiline />
          <Button title="Submit rating" onPress={submit} loading={busy} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
