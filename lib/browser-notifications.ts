"use client";

/** Thin wrappers around the Notification API, safe to call in any browser. */

export function notificationsSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export function permissionState(): NotificationPermission | "unsupported" {
  if (!notificationsSupported()) return "unsupported";
  return Notification.permission;
}

export async function requestPermission(): Promise<NotificationPermission> {
  if (!notificationsSupported()) return "denied";
  return Notification.requestPermission();
}

export function showBrowserNotification(title: string, body?: string) {
  if (!notificationsSupported() || Notification.permission !== "granted") return;
  try {
    new Notification(title, {
      body,
      icon: "/icon.png",
      badge: "/icon.png",
      silent: false,
    });
  } catch {
    // Some browsers require a service worker for Notification construction;
    // fail silently — the in-app center still shows everything.
  }
}
