import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";
import { ProfileForm } from "./profile-form";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("greeting_name, sky_override")
    .eq("id", user!.id)
    .single();

  return (
    <div className="space-y-8 animate-fade-up">
      <header className="space-y-4">
        <Link
          href="/more"
          className="inline-flex items-center gap-1 text-caption text-moon-muted hover:text-moon"
        >
          <ChevronLeft size={16} /> Back
        </Link>
        <div>
          <h1 className="font-display text-display-md text-moon">
            Profile &amp; sky
          </h1>
          <p className="mt-1 text-body text-moon-muted">{user!.email}</p>
        </div>
      </header>

      <div className="glass p-6">
        <ProfileForm
          greetingName={profile?.greeting_name ?? null}
          skyOverride={profile?.sky_override ?? null}
        />
      </div>

      <form action={signOut}>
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
