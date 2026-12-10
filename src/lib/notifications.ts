import type * as NotificationsNS from 'expo-notifications';
import { isRunningInExpoGo } from 'expo';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { api } from './api';

type NotificationsModule = typeof NotificationsNS;
export interface NotificationPayloadData {
  booking_id?: number;
  training_request_id?: number;
}

let cachedModule: NotificationsModule | null | undefined;

/**
 * Lazily load `expo-notifications` so Expo Go on Android does not crash at import time
 * trying to resolve native modules (e.g. `ExpoTopicSubscriptionModule`) absent from Expo Go.
 */
function getNotificationsModule(): NotificationsModule | null {
  if (cachedModule !== undefined) return cachedModule;
  if (Platform.OS === 'web' || (Platform.OS === 'android' && isRunningInExpoGo())) {
    cachedModule = null;
    return null;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('expo-notifications') as NotificationsModule;
    mod.setNotificationHandler({
      handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
    });
    cachedModule = mod;
    return mod;
  } catch (e) {
    console.log('[push] notifications module unavailable:', (e as Error).message);
    cachedModule = null;
    return null;
  }
}

/** Ask for permission and register the device push token with the API. Safe to call repeatedly; never throws. */
export async function registerForPush(): Promise<string | null> {
  try {
    const Notifications = getNotificationsModule();
    if (!Notifications || !Device.isDevice) return null;
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', { name: 'Booking updates', importance: Notifications.AndroidImportance.HIGH });
    }
    const { status: existing } = await Notifications.getPermissionsAsync();
    let status = existing;
    if (existing !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
    if (status !== 'granted') return null;
    const projectId = Constants.expoConfig?.extra?.eas?.projectId || Constants.easConfig?.projectId;
    let token: string | null = null;
    if (projectId) token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    else token = (await Notifications.getDevicePushTokenAsync()).data; // raw FCM/APNs token, sent via firebase-admin on the server
    if (token) await api.post('/auth/me/push-token', { token: String(token) });
    return token ? String(token) : null;
  } catch (e) {
    console.log('[push] registration skipped:', (e as Error).message);
    return null;
  }
}

/** Subscribe to foreground notifications and notification taps. Returns an unsubscribe cleanup. */
export function subscribeToNotifications(
  onNavigate: (data: NotificationPayloadData) => void,
  onReceive: () => void,
): () => void {
  const Notifications = getNotificationsModule();
  if (!Notifications) return () => {};
  const sub = Notifications.addNotificationResponseReceivedListener((resp) => {
    const data = resp.notification.request.content.data as NotificationPayloadData;
    if (data) onNavigate(data);
  });
  const sub2 = Notifications.addNotificationReceivedListener(() => { onReceive(); });
  return () => { sub.remove(); sub2.remove(); };
}
