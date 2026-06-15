"use client";

import { useEffect, useState } from "react";
import { greetingForHour } from "@/lib/sky";

/**
 * Time-aware greeting computed on the client so it reflects her actual local
 * hour, not the server's. Falls back gracefully before hydration.
 */
export function Greeting({ name }: { name: string | null }) {
  const [line, setLine] = useState<string>(name ? `Hello, ${name}` : "Hello");

  useEffect(() => {
    const update = () => setLine(greetingForHour(new Date().getHours(), name));
    update();
    const id = window.setInterval(update, 60 * 1000);
    return () => window.clearInterval(id);
  }, [name]);

  return (
    <h1 className="font-display text-display-lg leading-tight text-moon">
      {line}
    </h1>
  );
}
