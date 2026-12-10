import React from 'react';
import { Alert as RNAlert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../lib/auth';
import { Screen, Card, Button, H1, P, Row, KV } from '../../components/ui';
import { colors } from '../../lib/theme';
import { API_URL } from '../../lib/api';
import { openPrivacy, openTerms } from '../../lib/links';

export default function Profile() {
  const router = useRouter();
  const { user, profile, logout } = useAuth();
  const confirmLogout = () => RNAlert.alert('Sign out', 'Are you sure you want to sign out?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Sign out', style: 'destructive', onPress: logout }]);
  const Item = ({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) => (
    <Card onPress={onPress} style={{ paddingVertical: 14 }}><Row between><Row><Ionicons name={icon} size={20} color={colors.primary} /><P bold>{label}</P></Row><Ionicons name="chevron-forward" size={18} color={colors.muted} /></Row></Card>
  );
  return (
    <Screen>
      <H1>{profile?.hospital_name}</H1>
      <P muted style={{ marginBottom: 16 }}>{user?.name} · {user?.email}</P>
      <Card>
        <KV k="Contact person" v={profile?.contact_person || user?.name || '—'} />
        <KV k="Phone" v={user?.phone || '—'} />
        <KV k="Address" v={profile?.address || '—'} />
        <KV k="City" v={profile?.city || '—'} />
        <KV k="Location" v={profile?.lat ? 'Set' : 'Not set'} />
      </Card>
      <Item icon="business-outline" label="Edit hospital profile" onPress={() => router.push('/profile/edit')} />
      <Item icon="school-outline" label="Free staff training requests" onPress={() => router.push('/training')} />
      <Item icon="card-outline" label="Payment history" onPress={() => router.push('/payments')} />
      <Item icon="notifications-outline" label="Notifications" onPress={() => router.push('/notifications')} />
      <Item icon="key-outline" label="Change password" onPress={() => router.push('/profile/password')} />
      <Item icon="shield-checkmark-outline" label="Privacy policy" onPress={openPrivacy} />
      <Item icon="document-text-outline" label="Terms & conditions" onPress={openTerms} />
      <Button title="Sign out" variant="secondary" onPress={confirmLogout} style={{ marginTop: 10 }} />
      <P muted small style={{ textAlign: 'center', marginTop: 16 }}>API: {API_URL}</P>
    </Screen>
  );
}
