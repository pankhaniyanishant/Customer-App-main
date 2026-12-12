import React from 'react';
import { Alert as RNAlert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../lib/auth';
import { useT } from '../../lib/i18n';
import { Screen, Card, Button, H1, P, Row, KV } from '../../components/ui';
import { LanguagePicker } from '../../components/LanguagePicker';
import { colors } from '../../lib/theme';
import { API_URL } from '../../lib/api';
import { openDemo, openPrivacy, openTerms } from '../../lib/links';

export default function Profile() {
  const router = useRouter();
  const { user, profile, logout } = useAuth();
  const { t } = useT();
  const confirmLogout = () => RNAlert.alert(t('common.signOut'), t('common.signOutConfirm'), [
    { text: t('common.cancel'), style: 'cancel' },
    { text: t('common.signOut'), style: 'destructive', onPress: logout },
  ]);
  const Item = ({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) => (
    <Card onPress={onPress} style={{ paddingVertical: 14 }}><Row between><Row><Ionicons name={icon} size={20} color={colors.primary} /><P bold>{label}</P></Row><Ionicons name="chevron-forward" size={18} color={colors.muted} /></Row></Card>
  );
  return (
    <Screen>
      <H1>{profile?.hospital_name}</H1>
      <P muted style={{ marginBottom: 16 }}>{user?.name} · {user?.email}</P>
      <Card>
        <KV k={t('auth.contactPerson')} v={profile?.contact_person || user?.name || '—'} />
        <KV k={t('auth.phone')} v={user?.phone || '—'} />
        <KV k={t('auth.address')} v={profile?.address || '—'} />
        <KV k={t('auth.city')} v={profile?.city || '—'} />
        <KV k={t('prof.location')} v={profile?.lat ? t('prof.set') : t('prof.notSet')} />
      </Card>
      <Card><LanguagePicker /></Card>
      <Item icon="business-outline" label={t('prof.editHospital')} onPress={() => router.push('/profile/edit')} />
      <Item icon="logo-youtube" label={t('common.demo')} onPress={openDemo} />
      <Item icon="school-outline" label={t('prof.training')} onPress={() => router.push('/training')} />
      <Item icon="card-outline" label={t('prof.paymentHistory')} onPress={() => router.push('/payments')} />
      <Item icon="notifications-outline" label={t('prof.notifications')} onPress={() => router.push('/notifications')} />
      <Item icon="key-outline" label={t('prof.changePassword')} onPress={() => router.push('/profile/password')} />
      <Item icon="shield-checkmark-outline" label={t('common.privacy')} onPress={openPrivacy} />
      <Item icon="document-text-outline" label={t('common.terms')} onPress={openTerms} />
      <Button title={t('common.signOut')} variant="secondary" onPress={confirmLogout} style={{ marginTop: 10 }} />
      <P muted small style={{ textAlign: 'center', marginTop: 16 }}>API: {API_URL}</P>
    </Screen>
  );
}
