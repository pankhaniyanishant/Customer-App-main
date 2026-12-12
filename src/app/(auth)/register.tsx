import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { Link } from 'expo-router';
import * as Location from 'expo-location';
import { useAuth } from '../../lib/auth';
import { errMsg } from '../../lib/api';
import { useT } from '../../lib/i18n';
import { Screen, Input, Button, H1, P, Alert, Row } from '../../components/ui';
import { LanguagePicker } from '../../components/LanguagePicker';
import { colors } from '../../lib/theme';
import { openPrivacy, openTerms } from '../../lib/links';

export default function Register() {
  const register = useAuth((s) => s.register);
  const { t } = useT();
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
      if (status !== 'granted') { setErr(t('common.locationDenied')); return; }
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
        <H1 style={{ marginTop: 24 }}>{t('auth.registerHospital')}</H1>
        <P muted style={{ marginBottom: 14 }}>{t('auth.registerSub')}</P>
        <LanguagePicker compact />
        {err ? <Alert kind="error">{err}</Alert> : null}
        <Input label={t('auth.hospitalName')} value={f.hospital_name} onChangeText={set('hospital_name')} placeholder="City General Hospital" />
        <Input label={t('auth.contactPerson')} value={f.name} onChangeText={set('name')} placeholder={t('auth.yourName')} />
        <Input label={t('auth.email')} value={f.email} onChangeText={set('email')} autoCapitalize="none" keyboardType="email-address" placeholder="admin@hospital.com" />
        <Input label={t('auth.phone')} value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" placeholder="98765 43210" />
        <Input label={t('auth.password')} value={f.password} onChangeText={set('password')} secureTextEntry hint={t('auth.passwordHint')} />
        <Input label={t('auth.address')} value={f.address} onChangeText={set('address')} multiline />
        <Input label={t('auth.city')} value={f.city} onChangeText={set('city')} placeholder="Ahmedabad" />
        <Row between style={{ marginBottom: 18 }}>
          <P small muted style={{ flex: 1 }}>{loc ? t('auth.locationSet', { lat: loc.lat.toFixed(4), lng: loc.lng.toFixed(4) }) : t('auth.locationHint')}</P>
          <Button small variant="secondary" title={loc ? t('common.update') : t('common.useMyLocation')} onPress={useLocation} loading={locBusy} />
        </Row>
        <Button title={t('auth.createAccount')} onPress={submit} loading={busy} />
        <P muted small style={{ textAlign: 'center', marginTop: 12 }}>{t('auth.agreePrefix')} <P small bold style={{ color: colors.primary }} onPress={openTerms}>{t('common.terms')}</P> {t('auth.and')} <P small bold style={{ color: colors.primary }} onPress={openPrivacy}>{t('common.privacy')}</P>.</P>
        <P muted style={{ textAlign: 'center', marginTop: 20 }}>{t('auth.alreadyRegistered')} <Link href="/(auth)/login" style={{ color: colors.primary, fontWeight: '600' }}>{t('auth.signIn')}</Link></P>
      </Screen>
    </KeyboardAvoidingView>
  );
}
