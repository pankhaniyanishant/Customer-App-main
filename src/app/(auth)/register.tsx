import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { Link } from 'expo-router';
import * as Location from 'expo-location';
import { useAuth } from '../../lib/auth';
import { errMsg } from '../../lib/api';
import { Screen, Input, Button, H1, P, Alert, Row } from '../../components/ui';
import { colors } from '../../lib/theme';
import { openPrivacy, openTerms } from '../../lib/links';

export default function Register() {
  const register = useAuth((s) => s.register);
  const [f, setF] = useState({ hospital_name: '', name: '', email: '', phone: '', password: '', address: '', city: '' });
  const [loc, setLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [locBusy, setLocBusy] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });

  const useLocation = async () => {
    setLocBusy(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') { setErr('Location permission denied'); return; }
      const pos = await Location.getCurrentPositionAsync({});
      setLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      const [addr] = await Location.reverseGeocodeAsync(pos.coords).catch(() => []);
      if (addr) setF((p) => ({ ...p, address: p.address || [addr.name, addr.street, addr.district, addr.city].filter(Boolean).join(', '), city: p.city || addr.city || '' }));
    } catch (e) { setErr(errMsg(e)); } finally { setLocBusy(false); }
  };

  const submit = async () => {
    setErr(''); setBusy(true);
    try { await register({ ...f, email: f.email.trim(), lat: loc?.lat ?? null, lng: loc?.lng ?? null }); }
    catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <H1 style={{ marginTop: 24 }}>Register your hospital</H1>
        <P muted style={{ marginBottom: 20 }}>Create an account to start booking verified housekeeping workers.</P>
        {err ? <Alert kind="error">{err}</Alert> : null}
        <Input label="Hospital name" value={f.hospital_name} onChangeText={set('hospital_name')} placeholder="City General Hospital" />
        <Input label="Contact person" value={f.name} onChangeText={set('name')} placeholder="Full name" />
        <Input label="Email" value={f.email} onChangeText={set('email')} autoCapitalize="none" keyboardType="email-address" placeholder="admin@hospital.com" />
        <Input label="Phone" value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" placeholder="98765 43210" />
        <Input label="Password" value={f.password} onChangeText={set('password')} secureTextEntry hint="At least 6 characters" />
        <Input label="Address" value={f.address} onChangeText={set('address')} placeholder="Street, area" multiline />
        <Input label="City" value={f.city} onChangeText={set('city')} placeholder="Ahmedabad" />
        <Row between style={{ marginBottom: 18 }}>
          <P small muted style={{ flex: 1 }}>{loc ? `Location set (${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)})` : 'Set your location so nearby workers get assigned first.'}</P>
          <Button small variant="secondary" title={loc ? 'Update' : 'Use my location'} onPress={useLocation} loading={locBusy} />
        </Row>
        <Button title="Create account" onPress={submit} loading={busy} />
        <P muted small style={{ textAlign: 'center', marginTop: 12 }}>By creating an account you agree to the <P small bold style={{ color: colors.primary }} onPress={openTerms}>Terms & Conditions</P> and <P small bold style={{ color: colors.primary }} onPress={openPrivacy}>Privacy Policy</P>.</P>
        <P muted style={{ textAlign: 'center', marginTop: 20 }}>Already registered? <Link href="/(auth)/login" style={{ color: colors.primary, fontWeight: '600' }}>Sign in</Link></P>
      </Screen>
    </KeyboardAvoidingView>
  );
}
