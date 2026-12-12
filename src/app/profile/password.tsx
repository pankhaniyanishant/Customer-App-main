import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { api, errMsg } from '../../lib/api';
import { useT } from '../../lib/i18n';
import { Screen, Card, Button, Input, Alert } from '../../components/ui';

export default function ChangePassword() {
  const router = useRouter();
  const { t } = useT();
  const [cur, setCur] = useState(''); const [nw, setNw] = useState(''); const [rep, setRep] = useState('');
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const save = async () => {
    if (nw.length < 6) { setErr(t('auth.pwMin6')); return; }
    if (nw !== rep) { setErr(t('auth.pwMismatch')); return; }
    setBusy(true); setErr('');
    try { await api.put('/auth/me/password', { current_password: cur, new_password: nw }); router.back(); } catch (e) { setErr(errMsg(e)); setBusy(false); }
  };
  return (
    <Screen>
      {err ? <Alert kind="error">{err}</Alert> : null}
      <Card>
        <Input label={t('pw.current')} value={cur} onChangeText={setCur} secureTextEntry />
        <Input label={t('pw.new')} value={nw} onChangeText={setNw} secureTextEntry />
        <Input label={t('pw.repeat')} value={rep} onChangeText={setRep} secureTextEntry />
        <Button title={t('pw.update')} onPress={save} loading={busy} />
      </Card>
    </Screen>
  );
}
