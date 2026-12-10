import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuth } from '../lib/auth';
import { registerForPush, subscribeToNotifications } from '../lib/notifications';
import { colors } from '../lib/theme';
import { Loading } from '../components/ui';

const qc = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 5000 } } });

function Gate() {
  const { ready, user, bootstrap } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => { bootstrap(); }, []);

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
      <Stack.Screen name="booking/new" options={{ title: 'New booking', presentation: 'modal' }} />
      <Stack.Screen name="booking/[id]" options={{ title: 'Booking' }} />
      <Stack.Screen name="complaint/[bookingId]" options={{ title: 'Raise a complaint', presentation: 'modal' }} />
      <Stack.Screen name="training/new" options={{ title: 'Request Free Staff Training', presentation: 'modal' }} />
      <Stack.Screen name="training/index" options={{ title: 'Staff training requests' }} />
      <Stack.Screen name="training/[id]" options={{ title: 'Training request' }} />
      <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
      <Stack.Screen name="payments" options={{ title: 'Payment history' }} />
      <Stack.Screen name="profile/edit" options={{ title: 'Hospital profile' }} />
      <Stack.Screen name="profile/password" options={{ title: 'Change password' }} />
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
