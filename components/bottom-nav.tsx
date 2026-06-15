"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Target,
  Sparkles,
  BookHeart,
  Menu,
} from "lucide-react";

const items = [
  { href: "/", label: "Today", icon: Home },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/habits", label: "Habits", icon: Sparkles },
  { href: "/journal", label: "Journal", icon: BookHeart },
  { href: "/more", label: "More", icon: Menu },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
      <div className="glass-strong mx-auto flex max-w-md items-center justify-around rounded-pill px-2 py-2">
        {items.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className="group flex flex-1 flex-col items-center gap-1 rounded-glass py-1.5 transition-colors"
              aria-current={active ? "page" : undefined}
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-pill transition-all duration-300 ${
                  active
                    ? "bg-gradient-to-br from-dawn-400 to-dawn-300 text-night-900 shadow-glow"
                    : "text-moon-muted group-hover:text-moon"
                }`}
              >
                <Icon size={18} strokeWidth={2} />
              </span>
              <span
                className={`text-[0.65rem] font-medium transition-colors ${
                  active ? "text-moon" : "text-moon-faint"
                }`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
