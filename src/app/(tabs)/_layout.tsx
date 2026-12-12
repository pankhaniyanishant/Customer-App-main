import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useT } from '../../lib/i18n';
import { colors } from '../../lib/theme';

export default function TabsLayout() {
  const { t } = useT();
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.muted, headerStyle: { backgroundColor: colors.surface }, headerShadowVisible: false, headerTitleStyle: { fontWeight: '600' }, tabBarStyle: { borderTopColor: colors.border }, sceneStyle: { backgroundColor: colors.bg } }}>
      <Tabs.Screen name="index" options={{ title: t('tab.home'), tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" color={String(color)} size={size} /> }} />
      <Tabs.Screen name="bookings" options={{ title: t('tab.bookings'), tabBarIcon: ({ color, size }) => <Ionicons name="calendar-outline" color={String(color)} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: t('tab.profile'), tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" color={String(color)} size={size} /> }} />
    </Tabs>
  );
}
