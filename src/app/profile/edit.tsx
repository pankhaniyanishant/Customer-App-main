import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { api, errMsg } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { Screen, Card, Button, Input, Alert, Row, P } from '../../components/ui';

export default function EditProfile() {
  const router = useRouter();
  const { user, profile, refresh } = useAuth();
  const [f, setF] = useState({ hospital_name: profile?.hospital_name || '', contact_person: profile?.contact_person || '', address: profile?.address || '', city: profile?.city || '', name: user?.name || '', phone: user?.phone || '' });
  const [loc, setLoc] = useState<{ lat: number; lng: number } | null>(profile?.lat ? { lat: Number(profile.lat), lng: Number(profile.lng) } : null);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [locBusy, setLocBusy] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  const useLocation = async () => {
    setLocBusy(true);
    try { const { status } = await Location.requestForegroundPermissionsAsync(); if (status !== 'granted') { setErr('Location permission denied'); return; } const pos = await Location.getCurrentPositionAsync({}); setLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude }); }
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
        <Input label="Hospital name" value={f.hospital_name} onChangeText={set('hospital_name')} />
        <Input label="Contact person" value={f.contact_person} onChangeText={set('contact_person')} />
        <Input label="Your name" value={f.name} onChangeText={set('name')} />
        <Input label="Phone" value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
        <Input label="Address" value={f.address} onChangeText={set('address')} multiline />
        <Input label="City" value={f.city} onChangeText={set('city')} />
        <Row between style={{ marginBottom: 16 }}><P small muted style={{ flex: 1 }}>{loc ? `Location: ${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}` : 'Location not set'}</P><Button small variant="secondary" title="Use my location" onPress={useLocation} loading={locBusy} /></Row>
        <Button title="Save changes" onPress={save} loading={busy} />
      </Card>
    </Screen>
  );
}
