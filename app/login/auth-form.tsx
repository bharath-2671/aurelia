"use client";

import { useActionState, useState } from "react";
import { signIn, signUp, type AuthResult } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initial: AuthResult = {};

export function AuthForm({ signupsAllowed }: { signupsAllowed: boolean }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const action = mode === "signin" ? signIn : signUp;
  const [state, formAction, pending] = useActionState(action, initial);

  return (
    <form action={formAction} className="space-y-5">
      {mode === "signup" && (
        <Input
          id="name"
          name="name"
          label="What should we call you?"
          placeholder="Your name"
          autoComplete="name"
        />
      )}

      <Input
        id="email"
        name="email"
        type="email"
        label="Email"
        placeholder="you@example.com"
        autoComplete="email"
        required
      />

      <Input
        id="password"
        name="password"
        type="password"
        label="Password"
        placeholder={mode === "signup" ? "At least 8 characters" : "Your password"}
        autoComplete={mode === "signin" ? "current-password" : "new-password"}
        required
      />

      {state.error && (
        <p className="text-caption text-dawn-300" role="alert">
          {state.error}
        </p>
      )}

      <Button type="submit" loading={pending} className="w-full">
        {mode === "signin" ? "Enter your sky" : "Create your sky"}
      </Button>

      {signupsAllowed && (
        <p className="text-center text-caption text-moon-muted">
          {mode === "signin" ? "First time here?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            className="font-medium text-aurora hover:underline"
          >
            {mode === "signin" ? "Create an account" : "Sign in"}
          </button>
        </p>
      )}
    </form>
  );
}
