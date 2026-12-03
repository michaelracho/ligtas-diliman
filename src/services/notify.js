// Optional device notifications for new Medium/High alerts.

import { getMeta, setMeta } from '../data/db';

export const notificationsSupported = () => typeof window !== 'undefined' && 'Notification' in window;

export function notificationsEnabled() {
  return notificationsSupported() && Notification.permission === 'granted' && getMeta('notify', true);
}

export async function enableNotifications() {
  if (!notificationsSupported()) return 'unsupported';
  const result = await Notification.requestPermission();
  setMeta('notify', result === 'granted');
  return result;
}

export function notifyAlert(title, body) {
  if (!notificationsEnabled()) return;
  try {
    new Notification(title, { body, icon: './icon-192.png', tag: title });
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  } catch {
    // Some mobile browsers only allow notifications from a service worker; ignore.
  }
}
