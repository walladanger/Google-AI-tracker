// Native desktop notifications helper

export class NotificationService {
  private static permissionGranted: boolean = false;

  public static isSupported(): boolean {
    return typeof window !== 'undefined' && 'Notification' in window;
  }

  public static getPermission(): NotificationPermission {
    if (!this.isSupported()) return 'denied';
    return Notification.permission;
  }

  public static async requestPermission(): Promise<boolean> {
    if (!this.isSupported()) return false;
    try {
      const perm = await Notification.requestPermission();
      this.permissionGranted = perm === 'granted';
      return this.permissionGranted;
    } catch {
      return false;
    }
  }

  public static sendDesktopNotification(title: string, options?: NotificationOptions): Notification | null {
    if (!this.isSupported()) return null;
    if (Notification.permission !== 'granted') return null;

    try {
      const n = new Notification(title, {
        icon: '/icon.svg',
        badge: '/icon.svg',
        ...options,
      });

      n.onclick = () => {
        window.focus();
        n.close();
      };

      return n;
    } catch (e) {
      console.warn('Could not post desktop notification:', e);
      return null;
    }
  }
}
