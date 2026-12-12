import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { api, errMsg } from '../../lib/api';
import { useT } from '../../lib/i18n';
import { Screen, Input, Button, H1, P, Alert } from '../../components/ui';
import { colors } from '../../lib/theme';

export default function ForgotPassword() {
  const router = useRouter();
  const { t } = useT();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState(''); const [code, setCode] = useState('');
  const [pw, setPw] = useState(''); const [pw2, setPw2] = useState('');
  const [err, setErr] = useState(''); const [info, setInfo] = useState(''); const [busy, setBusy] = useState(false);

  const sendCode = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setErr(t('auth.enterRegEmail')); return; }
    setBusy(true); setErr('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email: email.trim() });
      setInfo(data.dev_code ? t('auth.devCodeInfo', { code: data.dev_code }) : t('auth.codeSentInfo'));
      setStep('code');
    } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  };

  const reset = async () => {
    if (!/^\d{6}$/.test(code.trim())) { setErr(t('auth.enter6Digit')); return; }
    if (pw.length < 6) { setErr(t('auth.pwMin6')); return; }
    if (pw !== pw2) { setErr(t('auth.pwMismatch')); return; }
    setBusy(true); setErr('');
    try {
      await api.post('/auth/reset-password', { email: email.trim(), code: code.trim(), new_password: pw });
      router.replace({ pathname: '/(auth)/login', params: { reset: '1' } });
    } catch (e) { setErr(errMsg(e)); setBusy(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen style={{ justifyContent: 'center', flexGrow: 1 }}>
        <H1>{t('auth.resetPassword')}</H1>
        <P muted style={{ marginBottom: 22 }}>{step === 'email' ? t('auth.resetEmailSub') : t('auth.resetCodeSub', { email: email.trim() })}</P>
        {err ? <Alert kind="error">{err}</Alert> : null}
        {info && step === 'code' ? <Alert kind="info">{info}</Alert> : null}
        {step === 'email' ? (
          <>
            <Input label={t('auth.email')} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" onSubmitEditing={sendCode} />
            <Button title={t('auth.sendCode')} onPress={sendCode} loading={busy} />
          </>
        ) : (
          <>
            <Input label={t('auth.resetCode')} value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} placeholder="123456" />
            <Input label={t('auth.newPassword')} value={pw} onChangeText={setPw} secureTextEntry hint={t('auth.passwordHint')} />
            <Input label={t('auth.confirmPassword')} value={pw2} onChangeText={setPw2} secureTextEntry onSubmitEditing={reset} />
            <Button title={t('auth.setNewPassword')} onPress={reset} loading={busy} />
            <Button title={t('auth.sendNewCode')} variant="ghost" onPress={sendCode} disabled={busy} style={{ marginTop: 8 }} />
          </>
        )}
        <P muted style={{ textAlign: 'center', marginTop: 20 }}><Link href="/(auth)/login" style={{ color: colors.primary, fontWeight: '600' }}>{t('auth.backToSignIn')}</Link></P>
      </Screen>
    </KeyboardAvoidingView>
  );
}
