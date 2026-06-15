import { format } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";
import { Greeting } from "./greeting";

/**
 * The Today page — her first sight each visit. For now it carries the
 * personalized greeting and date; in later phases this becomes the daily
 * overview (today's habits, next event, water ring, a gentle prompt).
 */
export default async function TodayPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("greeting_name")
    .eq("id", user!.id)
    .single();

  const name = profile?.greeting_name ?? null;
  const today = format(new Date(), "EEEE, MMMM d");

  return (
    <div className="space-y-8">
      <header className="animate-fade-up space-y-2">
        <p className="text-caption uppercase tracking-[0.25em] text-moon-muted">
          {today}
        </p>
        <Greeting name={name} />
        <p className="text-body text-moon-muted">
          This is your sky. Everything here is just for you.
        </p>
      </header>

      {/* Placeholder cards — these become live modules in later phases. */}
      <section
        className="animate-fade-up space-y-4"
        style={{ animationDelay: "120ms" }}
      >
        <div className="glass p-6">
          <p className="text-title font-display text-moon">Your day, gathered</p>
          <p className="mt-1 text-caption text-moon-muted">
            Today&apos;s habits, your next event, and a moment to breathe will
            live here. Coming as the spaces come online.
          </p>
        </div>
      </section>

      <form action={signOut} className="pt-4">
        <button
          type="submit"
          className="text-caption text-moon-faint underline-offset-4 hover:text-moon-muted hover:underline"
        >
          Sign out
        </button>
      </form>
    </div>
  );
}
