export type ReminderPrefs = { enabled: boolean; hour: number };

const KEY = "czen.reminder.v1";

export const DEFAULT_REMINDER: ReminderPrefs = { enabled: false, hour: 9 };

export function loadReminder(): ReminderPrefs {
  if (typeof window === "undefined") return DEFAULT_REMINDER;
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? { ...DEFAULT_REMINDER, ...JSON.parse(raw) } : DEFAULT_REMINDER;
  } catch {
    return DEFAULT_REMINDER;
  }
}

export function saveReminder(r: ReminderPrefs) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(r));
  } catch {
    /* ignore */
  }
}

export function notificationsSupported() {
  return typeof window !== "undefined" && "Notification" in window;
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!notificationsSupported()) return "denied";
  if (Notification.permission === "granted") return "granted";
  return Notification.requestPermission();
}

export async function showNotification(title: string, body: string) {
  if (!notificationsSupported() || Notification.permission !== "granted") return false;
  const options: NotificationOptions = {
    body,
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    tag: "curiouszen-daily",
  };
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) await reg.showNotification(title, options);
    else new Notification(title, options);
    return true;
  } catch {
    return false;
  }
}

const FIRED_KEY = "czen.reminder.fired.v1";

/** Fires the daily nudge when the app is open past the chosen hour. */
export function maybeFireDailyReminder(r: ReminderPrefs) {
  if (!r.enabled) return;
  const today = new Date().toISOString().slice(0, 10);
  if (typeof window === "undefined") return;
  if (window.localStorage.getItem(FIRED_KEY) === today) return;
  if (new Date().getHours() < r.hour) return;
  window.localStorage.setItem(FIRED_KEY, today);
  void showNotification("CuriousZen", "Your fresh batch of curiosities is waiting 🌙");
}
