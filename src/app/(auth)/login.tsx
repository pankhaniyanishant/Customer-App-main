import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform } from 'react-native';
import { Link, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../lib/auth';
import { errMsg } from '../../lib/api';
import { Screen, Input, Button, H1, P, Alert } from '../../components/ui';
import { colors } from '../../lib/theme';

export default function Login() {
  const login = useAuth((s) => s.login);
  const { reset } = useLocalSearchParams<{ reset?: string }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!email || !password) { setErr('Enter your email and password'); return; }
    setBusy(true); setErr('');
    try { await login(email.trim(), password); } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  };
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen style={{ justifyContent: 'center', flexGrow: 1 }}>
        <Image source={require('../../../assets/logo.png')} style={{ width: 230, height: 69, resizeMode: 'contain', marginBottom: 20 }} accessibilityLabel="GRUUTO" />
        <H1>Welcome back</H1>
        <P muted style={{ marginBottom: 22 }}>Sign in to book housekeeping workers for your hospital.</P>
        {reset === '1' && !err ? <Alert kind="success">Password changed. Sign in with your new password.</Alert> : null}
        {err ? <Alert kind="error">{err}</Alert> : null}
        <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@hospital.com" />
        <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••••" onSubmitEditing={submit} />
        <Link href="/(auth)/forgot-password" style={{ color: colors.primary, fontWeight: '600', alignSelf: 'flex-end', marginTop: -6, marginBottom: 16 }}>Forgot password?</Link>
        <Button title="Sign in" onPress={submit} loading={busy} />
        <P muted style={{ textAlign: 'center', marginTop: 20 }}>New hospital? <Link href="/(auth)/register" style={{ color: colors.primary, fontWeight: '600' }}>Create an account</Link></P>
      </Screen>
    </KeyboardAvoidingView>
  );
}
