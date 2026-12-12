import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { api, errMsg } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { useT } from '../../lib/i18n';
import { money } from '../../lib/format';
import { Screen, Card, Button, Input, P, H2, KV, Row, Stepper, Alert } from '../../components/ui';
import { DateTimeField } from '../../components/DateTimeField';
import type { Pricing, Quote } from '../../lib/types';

function nextSlot() { const d = new Date(Date.now() + 2 * 3600000); d.setMinutes(0, 0, 0); return d; }

export default function NewBooking() {
  const router = useRouter();
  const qc = useQueryClient();
  const profile = useAuth((s) => s.profile);
  const { t } = useT();
  const pricing = useQuery({ queryKey: ['pricing'], queryFn: () => api.get('/pricing').then((r) => r.data as Pricing) });
  const [start, setStart] = useState(nextSlot());
  const [hours, setHours] = useState(4);
  const [workers, setWorkers] = useState(1);
  const [address, setAddress] = useState(profile?.address || '');
  const [loc, setLoc] = useState<{ lat: number; lng: number } | null>(profile?.lat && profile?.lng ? { lat: Number(profile.lat), lng: Number(profile.lng) } : null);
  const [notes, setNotes] = useState('');
  const [quote, setQuote] = useState<Quote | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [locBusy, setLocBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    api.post('/customer/bookings/quote', { duration_hours: hours, workers_required: workers }).then((r) => { if (alive) { setQuote(r.data); setErr(''); } }).catch((e) => { if (alive) { setQuote(null); setErr(errMsg(e)); } });
    return () => { alive = false; };
  }, [hours, workers]);

  const useLocation = async () => {
    setLocBusy(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') { setErr(t('common.locationDenied')); return; }
      const pos = await Location.getCurrentPositionAsync({});
      setLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      const [a] = await Location.reverseGeocodeAsync(pos.coords).catch(() => []);
      if (a && !address) setAddress([a.name, a.street, a.district, a.city].filter(Boolean).join(', '));
    } catch (e) { setErr(errMsg(e)); } finally { setLocBusy(false); }
  };

  const submit = async () => {
    if (!address.trim()) { setErr(t('book.enterAddress')); return; }
    if (start.getTime() < Date.now()) { setErr(t('book.futureStart')); return; }
    setBusy(true); setErr('');
    try {
      const r = await api.post('/customer/bookings', { scheduled_start: start.toISOString(), duration_hours: hours, workers_required: workers, address, lat: loc?.lat ?? null, lng: loc?.lng ?? null, notes: notes || undefined });
      qc.invalidateQueries({ queryKey: ['bookings'] }); qc.invalidateQueries({ queryKey: ['dashboard'] });
      router.replace(`/booking/${r.data.id}`);
    } catch (e) { setErr(errMsg(e)); setBusy(false); }
  };

  const p = pricing.data;
  return (
    <Screen>
      {err ? <Alert kind="error">{err}</Alert> : null}
      <Card>
        <H2 style={{ marginBottom: 12 }}>{t('book.when')}</H2>
        <DateTimeField label={t('book.startDateTime')} value={start} onChange={setStart} minimumDate={new Date()} />
        <P bold style={{ marginBottom: 6 }}>{t('book.duration')}</P>
        <Row between><Stepper value={hours} onChange={setHours} min={p?.min_booking_hours || 1} max={24} step={1} suffix="h" /><P muted small>{t('book.minHours', { h: p?.min_booking_hours ?? 2 })}</P></Row>
      </Card>
      <Card>
        <H2 style={{ marginBottom: 12 }}>{t('book.workers')}</H2>
        <Row between><Stepper value={workers} onChange={setWorkers} min={1} max={p?.max_workers_per_booking || 20} /><P muted small>{t('book.maxWorkers', { n: p?.max_workers_per_booking ?? 20 })}</P></Row>
        <P muted small style={{ marginTop: 8 }}>{t('book.workersHint')}</P>
      </Card>
      <Card>
        <H2 style={{ marginBottom: 12 }}>{t('book.where')}</H2>
        <Input label={t('book.workAddress')} value={address} onChangeText={setAddress} multiline placeholder={t('book.workAddressPh')} />
        <Row between style={{ marginBottom: 14 }}>
          <P small muted style={{ flex: 1 }}>{loc ? t('book.pinned', { lat: loc.lat.toFixed(4), lng: loc.lng.toFixed(4) }) : t('book.noPin')}</P>
          <Button small variant="secondary" title={loc ? t('common.repin') : t('common.useMyLocation')} onPress={useLocation} loading={locBusy} />
        </Row>
        <Input label={t('book.notes')} value={notes} onChangeText={setNotes} multiline placeholder={t('book.notesPh')} />
      </Card>
      <Card>
        <H2 style={{ marginBottom: 8 }}>{t('book.priceEstimate')}</H2>
        {quote ? <View>
          <KV k={`${workers} × ${hours}h × ${money(quote.hourly_rate, quote.currency)}/h`} v={money(quote.subtotal, quote.currency)} />
          <KV k={t('book.includesFee', { pct: quote.platform_fee_percent })} v={money(quote.platform_fee, quote.currency)} />
          <KV k={t('book.totalPayable')} v={<P bold style={{ fontSize: 17 }}>{money(quote.total_amount, quote.currency)}</P>} />
          <P muted small style={{ marginTop: 6 }}>{t('book.pricePolicy', { free: p?.cancellation_free_hours ?? 12, fee: p?.cancellation_fee_percent ?? 20 })}</P>
        </View> : <P muted>{t('book.calculating')}</P>}
      </Card>
      <Button title={quote ? `${t('book.confirm')} · ${money(quote.total_amount, quote.currency)}` : t('book.confirm')} onPress={submit} loading={busy} disabled={!quote} />
    </Screen>
  );
}
