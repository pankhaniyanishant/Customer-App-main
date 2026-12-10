import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { api, errMsg } from '../../lib/api';
import { Screen, Input, Button, H1, P, Alert } from '../../components/ui';
import { colors } from '../../lib/theme';

export default function ForgotPassword() {
  const router = useRouter();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState(''); const [code, setCode] = useState('');
  const [pw, setPw] = useState(''); const [pw2, setPw2] = useState('');
  const [err, setErr] = useState(''); const [info, setInfo] = useState(''); const [busy, setBusy] = useState(false);

  const sendCode = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setErr('Enter the email you registered with'); return; }
    setBusy(true); setErr('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email: email.trim() });
      setInfo(data.dev_code ? `Email is not set up on this server yet. Your code is ${data.dev_code}.` : 'We sent a 6-digit code to your email. It expires in 15 minutes.');
      setStep('code');
    } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  };

  const reset = async () => {
    if (!/^\d{6}$/.test(code.trim())) { setErr('Enter the 6-digit code'); return; }
    if (pw.length < 6) { setErr('New password must be at least 6 characters'); return; }
    if (pw !== pw2) { setErr('Passwords do not match'); return; }
    setBusy(true); setErr('');
    try {
      await api.post('/auth/reset-password', { email: email.trim(), code: code.trim(), new_password: pw });
      router.replace({ pathname: '/(auth)/login', params: { reset: '1' } });
    } catch (e) { setErr(errMsg(e)); setBusy(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen style={{ justifyContent: 'center', flexGrow: 1 }}>
        <H1>Reset password</H1>
        <P muted style={{ marginBottom: 22 }}>{step === 'email' ? 'Enter your account email and we will send you a reset code.' : `Enter the code sent to ${email.trim()} and choose a new password.`}</P>
        {err ? <Alert kind="error">{err}</Alert> : null}
        {info && step === 'code' ? <Alert kind="info">{info}</Alert> : null}
        {step === 'email' ? (
          <>
            <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" onSubmitEditing={sendCode} />
            <Button title="Send code" onPress={sendCode} loading={busy} />
          </>
        ) : (
          <>
            <Input label="Reset code" value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} placeholder="123456" />
            <Input label="New password" value={pw} onChangeText={setPw} secureTextEntry hint="At least 6 characters" />
            <Input label="Confirm new password" value={pw2} onChangeText={setPw2} secureTextEntry onSubmitEditing={reset} />
            <Button title="Set new password" onPress={reset} loading={busy} />
            <Button title="Send a new code" variant="ghost" onPress={sendCode} disabled={busy} style={{ marginTop: 8 }} />
          </>
        )}
        <P muted style={{ textAlign: 'center', marginTop: 20 }}><Link href="/(auth)/login" style={{ color: colors.primary, fontWeight: '600' }}>Back to sign in</Link></P>
      </Screen>
    </KeyboardAvoidingView>
  );
}
