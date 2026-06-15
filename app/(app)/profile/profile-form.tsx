"use client";

import { useActionState } from "react";
import { updateProfile, type ProfileResult } from "@/app/profile/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initial: ProfileResult = {};

const skyOptions = [
  { value: "auto", label: "Follow my day" },
  { value: "dawn", label: "Dawn" },
  { value: "day", label: "Day" },
  { value: "dusk", label: "Dusk" },
  { value: "night", label: "Night" },
];

export function ProfileForm({
  greetingName,
  skyOverride,
}: {
  greetingName: string | null;
  skyOverride: string | null;
}) {
  const [state, formAction, pending] = useActionState(updateProfile, initial);

  return (
    <form action={formAction} className="space-y-6">
      <Input
        id="greeting_name"
        name="greeting_name"
        label="How should your sky greet you?"
        placeholder="Your name"
        defaultValue={greetingName ?? ""}
      />

      <div className="space-y-2">
        <label
          htmlFor="sky_override"
          className="block text-caption font-medium text-moon-muted"
        >
          Your sky
        </label>
        <select
          id="sky_override"
          name="sky_override"
          defaultValue={skyOverride ?? "auto"}
          className="w-full rounded-glass border border-white/15 bg-white/5 px-4 py-3 text-body text-moon backdrop-blur focus:border-aurora/60 focus:outline-none"
        >
          {skyOptions.map((o) => (
            <option key={o.value} value={o.value} className="bg-night-800">
              {o.label}
            </option>
          ))}
        </select>
        <p className="text-caption text-moon-faint">
          Let it drift with the hour, or hold one mood always.
        </p>
      </div>

      {state.error && (
        <p className="text-caption text-dawn-300" role="alert">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p className="text-caption text-aurora" role="status">
          Saved.
        </p>
      )}

      <Button type="submit" loading={pending}>
        Save changes
      </Button>
    </form>
  );
}
