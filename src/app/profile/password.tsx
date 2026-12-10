import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { api, errMsg } from '../../lib/api';
import { Screen, Card, Button, Input, Alert } from '../../components/ui';

export default function ChangePassword() {
  const router = useRouter();
  const [cur, setCur] = useState(''); const [nw, setNw] = useState(''); const [rep, setRep] = useState('');
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const save = async () => {
    if (nw.length < 6) { setErr('New password must be at least 6 characters'); return; }
    if (nw !== rep) { setErr('Passwords do not match'); return; }
    setBusy(true); setErr('');
    try { await api.put('/auth/me/password', { current_password: cur, new_password: nw }); router.back(); } catch (e) { setErr(errMsg(e)); setBusy(false); }
  };
  return (
    <Screen>
      {err ? <Alert kind="error">{err}</Alert> : null}
      <Card>
        <Input label="Current password" value={cur} onChangeText={setCur} secureTextEntry />
        <Input label="New password" value={nw} onChangeText={setNw} secureTextEntry />
        <Input label="Repeat new password" value={rep} onChangeText={setRep} secureTextEntry />
        <Button title="Update password" onPress={save} loading={busy} />
      </Card>
    </Screen>
  );
}
