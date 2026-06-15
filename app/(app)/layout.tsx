import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SkyBackground } from "@/components/sky-background";
import { BottomNav } from "@/components/bottom-nav";
import { NotificationBell } from "./notifications/notification-bell";
import { ReminderSync } from "./notifications/reminder-sync";
import {
  unreadCount,
  getNotificationSettings,
} from "./notifications/actions";
import type { SkyPhase } from "@/lib/sky";

/**
 * The shell wrapping every authenticated page. Confirms the session, paints the
 * living sky, runs reminder generation on load, and anchors the top bar
 * (greeting mark + notification bell) and bottom nav.
 */
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("sky_override")
    .eq("id", user.id)
    .single();

  const override = (profile?.sky_override ?? null) as SkyPhase | null;

  const [count, settings] = await Promise.all([
    unreadCount(),
    getNotificationSettings(),
  ]);

  return (
    <>
      <SkyBackground override={override} />
      <ReminderSync browserEnabled={settings?.browser_enabled ?? false} />

      <div className="mx-auto min-h-dvh w-full max-w-md px-5 pb-28 pt-4">
        {/* Top bar */}
        <div className="mb-2 flex items-center justify-between">
          <Link
            href="/"
            className="font-display text-caption uppercase tracking-[0.3em] text-moon-muted"
          >
            Aurelia
          </Link>
          <NotificationBell initialCount={count} />
        </div>
        {children}
      </div>

      <BottomNav />
    </>
  );
}
