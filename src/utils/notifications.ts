import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function ensurePermission(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

let scheduledId: string | null = null;

export async function scheduleDailyReminder(hour: number, minute: number, body: string): Promise<boolean> {
  const granted = await ensurePermission();
  if (!granted) return false;
  await cancelDailyReminder();
  const id = await Notifications.scheduleNotificationAsync({
    content: { title: 'VAIBHAV FIT', body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
  scheduledId = id;
  return true;
}

export async function cancelDailyReminder() {
  if (scheduledId) {
    await Notifications.cancelScheduledNotificationAsync(scheduledId);
    scheduledId = null;
  }
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const n of scheduled) {
    if (n.content.title === 'VAIBHAV FIT') {
      await Notifications.cancelScheduledNotificationAsync(n.identifier);
    }
  }
}

export async function notifyWorkoutReminder() {
  if (Platform.OS === 'web') return;
  const granted = await ensurePermission();
  if (!granted) return;
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Time to move', body: 'Your daily workout is waiting. Even 15 minutes counts.' },
    trigger: null,
  });
}
