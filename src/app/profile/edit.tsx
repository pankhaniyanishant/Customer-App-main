import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { api, errMsg } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { useT } from '../../lib/i18n';
import { Screen, Card, Button, Input, Alert, Row, P } from '../../components/ui';

export default function EditProfile() {
  const router = useRouter();
  const { user, profile, refresh } = useAuth();
  const { t } = useT();
  const [f, setF] = useState({ hospital_name: profile?.hospital_name || '', contact_person: profile?.contact_person || '', address: profile?.address || '', city: profile?.city || '', name: user?.name || '', phone: user?.phone || '' });
  const [loc, setLoc] = useState<{ lat: number; lng: number } | null>(profile?.lat ? { lat: Number(profile.lat), lng: Number(profile.lng) } : null);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [locBusy, setLocBusy] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  const useLocation = async () => {
    setLocBusy(true);
    try { const { status } = await Location.requestForegroundPermissionsAsync(); if (status !== 'granted') { setErr(t('common.locationDenied')); return; } const pos = await Location.getCurrentPositionAsync({}); setLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude }); }
    catch (e) { setErr(errMsg(e)); } finally { setLocBusy(false); }
  };
  const save = async () => {
    setBusy(true); setErr('');
    try {
      await api.put('/customer/profile', { hospital_name: f.hospital_name, contact_person: f.contact_person, address: f.address, city: f.city, lat: loc?.lat ?? null, lng: loc?.lng ?? null });
      await api.put('/auth/me', { name: f.name, phone: f.phone });
      await refresh(); router.back();
    } catch (e) { setErr(errMsg(e)); setBusy(false); }
  };
  return (
    <Screen>
      {err ? <Alert kind="error">{err}</Alert> : null}
      <Card>
        <Input label={t('auth.hospitalName')} value={f.hospital_name} onChangeText={set('hospital_name')} />
        <Input label={t('auth.contactPerson')} value={f.contact_person} onChangeText={set('contact_person')} />
        <Input label={t('auth.yourName')} value={f.name} onChangeText={set('name')} />
        <Input label={t('auth.phone')} value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
        <Input label={t('auth.address')} value={f.address} onChangeText={set('address')} multiline />
        <Input label={t('auth.city')} value={f.city} onChangeText={set('city')} />
        <Row between style={{ marginBottom: 16 }}><P small muted style={{ flex: 1 }}>{loc ? t('prof.locCoords', { lat: loc.lat.toFixed(4), lng: loc.lng.toFixed(4) }) : t('prof.locNotSet')}</P><Button small variant="secondary" title={t('common.useMyLocation')} onPress={useLocation} loading={locBusy} /></Row>
        <Button title={t('common.save')} onPress={save} loading={busy} />
      </Card>
    </Screen>
  );
}
