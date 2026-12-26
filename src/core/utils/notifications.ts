import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

const native = () => Capacitor.getPlatform() !== 'web';
/** Fixed ids, so setting a new meter replaces the old reminders. */
const ID = { soon: 1, over: 2, near: 3 };
const WARN_MINUTES = 10;

let webTimers: number[] = [];

function show(title: string, body: string) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try { new Notification(title, { body, icon: '/icon-192.png' }); } catch {}
}

export const NotificationService = {
  async requestPermission(): Promise<boolean> {
    try {
      if (native()) return (await LocalNotifications.requestPermissions()).display === 'granted';
      if (!('Notification' in window)) return false;
      if (Notification.permission === 'granted') return true;
      return (await Notification.requestPermission()) === 'granted';
    } catch { return false; }
  },

  /** Reminders for the parking meter. On a phone they arrive even when the app is closed. */
  async setMeter(endsAt: number | null): Promise<void> {
    webTimers.forEach((t) => window.clearTimeout(t));
    webTimers = [];
    const due = endsAt === null ? [] : [
      { id: ID.soon, at: endsAt - WARN_MINUTES * 60000, title: `${WARN_MINUTES} minutes left`, body: 'Your parking time is almost over.' },
      { id: ID.over, at: endsAt, title: 'Parking time is over', body: 'Time to move your car.' },
    ].filter((n) => n.at > Date.now());
    try {
      if (!native()) {
        webTimers = due.map((n) => window.setTimeout(() => show(n.title, n.body), n.at - Date.now()));
        return;
      }
      await LocalNotifications.cancel({ notifications: [{ id: ID.soon }, { id: ID.over }] });
      if (due.length) {
        await LocalNotifications.schedule({
          notifications: due.map(({ id, at, title, body }) => ({ id, title, body, schedule: { at: new Date(at), allowWhileIdle: true } })),
        });
      }
    } catch {}
  },

  nearCar(metres: number): void {
    const title = 'Almost there', body = `Your car is ${metres} m away.`;
    if (!native()) { show(title, body); return; }
    LocalNotifications.schedule({ notifications: [{ id: ID.near, title, body }] }).catch(() => {});
  },
};
