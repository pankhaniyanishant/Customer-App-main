import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuth } from '../lib/auth';
import { useLang, useT } from '../lib/i18n';
import { registerForPush, subscribeToNotifications } from '../lib/notifications';
import { colors } from '../lib/theme';
import { Loading } from '../components/ui';

const qc = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 5000 } } });

function Gate() {
  const { ready, user, bootstrap } = useAuth();
  const bootstrapLang = useLang((s) => s.bootstrapLang);
  const { t } = useT();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => { bootstrap(); bootstrapLang(); }, []);

  useEffect(() => {
    if (!ready) return;
    const inAuth = segments[0] === '(auth)';
    if (!user && !inAuth) router.replace('/(auth)/login');
    if (user && inAuth) router.replace('/(tabs)');
  }, [ready, user, segments]);

  useEffect(() => {
    if (!user) return;
    registerForPush();
    return subscribeToNotifications(
      (data) => {
        if (data.training_request_id) router.push(`/training/${data.training_request_id}`);
        else if (data.booking_id) router.push(`/booking/${data.booking_id}`);
      },
      () => { qc.invalidateQueries(); },
    );
  }, [user]);

  if (!ready) return <Loading />;
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: colors.surface }, headerTintColor: colors.text, headerTitleStyle: { fontWeight: '600' }, headerShadowVisible: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="booking/new" options={{ title: t('nav.newBooking'), presentation: 'modal' }} />
      <Stack.Screen name="booking/[id]" options={{ title: t('nav.booking') }} />
      <Stack.Screen name="complaint/[bookingId]" options={{ title: t('nav.complaint'), presentation: 'modal' }} />
      <Stack.Screen name="training/new" options={{ title: t('nav.trainingNew'), presentation: 'modal' }} />
      <Stack.Screen name="training/index" options={{ title: t('nav.trainingList') }} />
      <Stack.Screen name="training/[id]" options={{ title: t('nav.trainingDetail') }} />
      <Stack.Screen name="notifications" options={{ title: t('nav.notifications') }} />
      <Stack.Screen name="payments" options={{ title: t('nav.payments') }} />
      <Stack.Screen name="profile/edit" options={{ title: t('nav.editProfile') }} />
      <Stack.Screen name="profile/password" options={{ title: t('nav.changePassword') }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={qc}>
        <StatusBar style="dark" />
        <Gate />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
