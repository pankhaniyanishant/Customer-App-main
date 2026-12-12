import React, { useState } from 'react';
import { View, Text, Alert as RNAlert, Linking, Modal, Pressable, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { api, errMsg, resolveMediaUrl } from '../../lib/api';
import { useT } from '../../lib/i18n';
import { money, dateTime, timeOnly, dateOnly } from '../../lib/format';
import { colors } from '../../lib/theme';
import { Screen, Card, Button, P, H2, KV, Row, Badge, Loading, Alert, Stars, Input, Empty } from '../../components/ui';
import type { BookingDetail, Assignment } from '../../lib/types';

export default function BookingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const { t } = useT();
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

  const cancel = () => RNAlert.alert(t('bdet.cancelPromptTitle'), t('bdet.cancelPromptBody'), [
    { text: t('bdet.keepBooking'), style: 'cancel' },
    { text: t('bdet.cancelBooking'), style: 'destructive', onPress: async () => { setBusy(true); try { await api.post(`/customer/bookings/${b.id}/cancel`, {}); refresh(); } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); } } },
  ]);

  const pay = async () => {
    setBusy(true); setErr('');
    try {
      const init = await api.post(`/customer/bookings/${b.id}/pay`);
      const { payment_id, checkout, amount, currency } = init.data;
      if (checkout?.type === 'mock') {
        await api.post(`/customer/payments/${payment_id}/confirm`, {});
        RNAlert.alert(t('bdet.paySuccess'), t('bdet.paySuccessBody', { amount: money(amount, currency) }));
      } else {
        RNAlert.alert(t('bdet.payGateway'), `Order ${init.data.order_id} (${checkout?.type})`);
      }
      refresh();
    } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  };

  const statusText: Record<string, string> = {
    pending: t('bdet.pending'),
    partially_assigned: t('bdet.partial', { acc: accepted.length, req: b.workers_required }),
    confirmed: t('bdet.confirmed'),
    in_progress: t('bdet.inProgress'),
    completed: needsPayment ? t('bdet.completedDue') : t('bdet.completedPaid'),
    cancelled: t('bdet.cancelled', { by: b.cancelled_by ? ` (${b.cancelled_by})` : '', reason: b.cancel_reason ? ` ${b.cancel_reason}` : '' }),
  };

  return (
    <Screen refreshing={q.isFetching && !q.isLoading} onRefresh={refresh}>
      {err ? <Alert kind="error">{err}</Alert> : null}
      <Card>
        <Row between><H2>{t('bdet.title', { id: b.id })}</H2><Badge status={b.status} /></Row>
        <P muted style={{ marginTop: 6 }}>{statusText[b.status]}</P>
        <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 12 }} />
        <KV k={t('bdet.date')} v={dateOnly(b.scheduled_start)} />
        <KV k={t('bdet.time')} v={`${timeOnly(b.scheduled_start)} – ${timeOnly(b.scheduled_end)} (${b.duration_hours}h)`} />
        <KV k={t('bdet.workers')} v={`${accepted.length} / ${b.workers_required}${offered.length ? ` · ${t('home.pendingCount', { count: offered.length })}` : ''}`} />
        <KV k={t('bdet.location')} v={b.address} />
        {b.notes ? <KV k={t('bdet.notes')} v={b.notes} /> : null}
      </Card>

      {needsPayment && (
        <Card style={{ borderColor: colors.accent, backgroundColor: colors.accentSoft }}>
          <Row between><View><P bold style={{ color: '#b24e00' }}>{t('bdet.paymentDue')}</P><Text style={{ fontSize: 22, fontWeight: '700', color: '#b24e00' }}>{money(amountDue)}</Text></View><Button title={t('bdet.payNow')} variant="accent" onPress={pay} loading={busy} /></Row>
          {b.status === 'cancelled' && <P small style={{ color: '#b24e00', marginTop: 6 }}>{t('bdet.lateCancelFee')}</P>}
        </Card>
      )}

      <Card>
        <H2 style={{ marginBottom: 10 }}>{t('bdet.assignedWorkers')}</H2>
        {accepted.length === 0 && offered.length === 0 && <Empty title={t('bdet.noWorkers')} body={t('bdet.noWorkersBody')} />}
        {accepted.map((a) => {
          const avatar = resolveMediaUrl(a.profile_image_url);
          return (
            <View key={a.id} style={{ paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border }}>
              <Row between>
                <Row style={{ flex: 1, gap: 10 }}>
                  {avatar ? <Image source={{ uri: avatar }} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primarySoft }} /> : null}
                  <View style={{ flex: 1 }}><P bold>{a.worker_name}</P><P muted small>★ {Number(a.rating_avg).toFixed(1)} · {a.jobs_completed}{a.distance_km != null ? ` · ${a.distance_km} km` : ''}</P></View>
                </Row>
                <Badge status={a.status} />
              </Row>
              <Row style={{ marginTop: 8, gap: 10 }}>
                {a.worker_phone && <Button small variant="secondary" title={t('bdet.call')} onPress={() => Linking.openURL(`tel:${a.worker_phone}`)} />}
                {a.check_in_at && <P small muted>{timeOnly(a.check_in_at)}{a.check_out_at ? ` – ${timeOnly(a.check_out_at)}` : ''}</P>}
                {a.status === 'completed' && (a.rated ? <P small style={{ color: colors.success }}>{t('bdet.rated')}</P> : <Button small title={t('bdet.rate')} onPress={() => setRateFor(a)} />)}
              </Row>
            </View>
          );
        })}
        {offered.length > 0 && <P muted small style={{ marginTop: 8 }}>{t('bdet.offeredPending', { n: offered.length })}</P>}
      </Card>

      <Card>
        <H2 style={{ marginBottom: 6 }}>{t('bdet.paymentSummary')}</H2>
        <KV k={`${b.workers_required} × ${b.duration_hours}h × ${money(b.hourly_rate)}`} v={money(b.subtotal)} />
        <KV k={t('bdet.platformFee', { pct: b.platform_fee_percent })} v={money(b.platform_fee)} />
        <KV k={t('bdet.total')} v={<P bold>{money(b.total_amount)}</P>} />
        {Number(b.cancellation_fee) > 0 && <KV k={t('bdet.cancelFee')} v={money(b.cancellation_fee)} />}
        <KV k={t('bdet.paymentStatus')} v={<Badge status={b.payment_status} />} />
        {b.payment?.paid_at && <KV k={t('bdet.paidOn')} v={dateTime(b.payment.paid_at)} />}
      </Card>

      {b.complaints.length > 0 && <Card><H2 style={{ marginBottom: 6 }}>{t('bdet.complaints')}</H2>{b.complaints.map((c) => <Row key={c.id} between style={{ paddingVertical: 6 }}><P style={{ flex: 1 }}>{c.subject}</P><Badge status={c.status} /></Row>)}</Card>}

      <Row style={{ gap: 10 }}>
        {canCancel && <Button title={t('bdet.cancelBooking')} variant="danger" onPress={cancel} loading={busy} style={{ flex: 1 }} />}
        {['in_progress', 'completed', 'cancelled'].includes(b.status) && <Button title={t('bdet.raiseComplaint')} variant="secondary" onPress={() => router.push(`/complaint/${b.id}`)} style={{ flex: 1 }} />}
      </Row>

      {rateFor && <RateModal a={rateFor} bookingId={b.id} onClose={() => setRateFor(null)} onDone={() => { setRateFor(null); refresh(); }} />}
    </Screen>
  );
}

function RateModal({ a, bookingId, onClose, onDone }: { a: Assignment; bookingId: number; onClose: () => void; onDone: () => void }) {
  const { t } = useT();
  const [stars, setStars] = useState(5); const [comment, setComment] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const submit = async () => { setBusy(true); try { await api.post(`/customer/bookings/${bookingId}/assignments/${a.id}/rate`, { stars, comment: comment || undefined }); onDone(); } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); } };
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'center', padding: 20 }} onPress={onClose}>
        <Pressable style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 20 }} onPress={() => {}}>
          <Row between><H2>{t('bdet.rateTitle', { name: a.worker_name })}</H2><Pressable onPress={onClose}><Ionicons name="close" size={22} /></Pressable></Row>
          {err ? <Alert kind="error">{err}</Alert> : null}
          <View style={{ alignItems: 'center', marginVertical: 16 }}><Stars value={stars} onChange={setStars} size={36} /></View>
          <Input placeholder={t('bdet.rateCommentPh')} value={comment} onChangeText={setComment} multiline />
          <Button title={t('bdet.submitRating')} onPress={submit} loading={busy} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
