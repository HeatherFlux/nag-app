import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { client, type Session } from './api';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

/** Ask permission, get the Expo push token and register it with the backend as a `push` channel (once per token). */
export async function registerForPush(session: Session): Promise<string | null> {
  if (!Device.isDevice) return null;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', { name: 'Nags', importance: Notifications.AndroidImportance.HIGH });
    await Notifications.setNotificationChannelAsync('urgent', { name: 'Urgent nags', importance: Notifications.AndroidImportance.MAX, vibrationPattern: [0, 400, 200, 400] });
  }
  let { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
  if (status !== 'granted') return null;
  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  const api = client(session);
  const existing = await api.channels();
  if (!existing.some((c) => c.type === 'push' && c.config?.expo_push_token === token)) await api.registerPush(token, `${Device.modelName ?? 'phone'}`);
  return token;
}
