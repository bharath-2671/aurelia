import { SkyBackground } from "@/components/sky-background";
import { AuthForm } from "./auth-form";

export default function LoginPage() {
  const signupsAllowed = process.env.ALLOW_SIGNUPS !== "false";

  return (
    <>
      <SkyBackground />
      <main className="flex min-h-dvh flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm animate-fade-up">
          <div className="mb-8 text-center">
            <p className="font-display text-caption uppercase tracking-[0.35em] text-moon-muted">
              Aurelia
            </p>
            <h1 className="mt-3 font-display text-display-lg text-moon">
              Your private sky
            </h1>
            <p className="mt-2 text-body text-moon-muted">
              A quiet place for your goals, habits, and dreams.
            </p>
          </div>

          <div className="glass-strong p-8">
            <AuthForm signupsAllowed={signupsAllowed} />
          </div>
        </div>
      </main>
    </>
  );
}
