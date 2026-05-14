export const NotificationService = {
  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) return false;
    if (Notification.permission === 'granted') return true;
    const result = await Notification.requestPermission();
    return result === 'granted';
  },

  isSupported(): boolean {
    return 'Notification' in window;
  },

  fire(title: string, body: string, icon?: string): void {
    if (Notification.permission !== 'granted') return;
    try {
      new Notification(title, { body, icon: icon ?? '/favicon.ico', badge: '/favicon.ico' });
    } catch {}
  },
};
