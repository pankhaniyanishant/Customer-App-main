import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform } from 'react-native';
import { Link, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../lib/auth';
import { errMsg } from '../../lib/api';
import { useT } from '../../lib/i18n';
import { Screen, Input, Button, H1, P, Alert } from '../../components/ui';
import { LanguagePicker } from '../../components/LanguagePicker';
import { colors } from '../../lib/theme';

export default function Login() {
  const login = useAuth((s) => s.login);
  const { t } = useT();
  const { reset } = useLocalSearchParams<{ reset?: string }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!email || !password) { setErr(t('auth.enterCreds')); return; }
    setBusy(true); setErr('');
    try { await login(email.trim(), password); } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  };
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen style={{ justifyContent: 'center', flexGrow: 1 }}>
        <LanguagePicker compact />
        <Image source={require('../../../assets/logo.png')} style={{ width: 230, height: 69, resizeMode: 'contain', marginBottom: 20 }} accessibilityLabel="GRUUTO" />
        <H1>{t('auth.welcomeBack')}</H1>
        <P muted style={{ marginBottom: 22 }}>{t('auth.signInSub')}</P>
        {reset === '1' && !err ? <Alert kind="success">{t('auth.passwordChanged')}</Alert> : null}
        {err ? <Alert kind="error">{err}</Alert> : null}
        <Input label={t('auth.email')} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@hospital.com" />
        <Input label={t('auth.password')} value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••••" onSubmitEditing={submit} />
        <Link href="/(auth)/forgot-password" style={{ color: colors.primary, fontWeight: '600', alignSelf: 'flex-end', marginTop: -6, marginBottom: 16 }}>{t('auth.forgotPassword')}</Link>
        <Button title={t('auth.signIn')} onPress={submit} loading={busy} />
        <P muted style={{ textAlign: 'center', marginTop: 20 }}>{t('auth.newHospital')} <Link href="/(auth)/register" style={{ color: colors.primary, fontWeight: '600' }}>{t('auth.createAccountLink')}</Link></P>
      </Screen>
    </KeyboardAvoidingView>
  );
}
