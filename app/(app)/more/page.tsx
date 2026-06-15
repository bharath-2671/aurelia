import Link from "next/link";
import {
  User,
  Calendar,
  CalendarDays,
  Droplets,
  Smile,
  Image as ImageIcon,
  StickyNote,
  Trophy,
  Bell,
  ChevronRight,
} from "lucide-react";

const spaces = [
  { href: "/profile", label: "Profile & sky", icon: User, ready: true },
  { href: "/timetable", label: "Timetable", icon: Calendar, ready: true },
  { href: "/calendar", label: "Calendar", icon: CalendarDays, ready: true },
  { href: "/mood", label: "Mood", icon: Smile, ready: true },
  { href: "/water", label: "Water", icon: Droplets, ready: true },
  { href: "/vision", label: "Vision board", icon: ImageIcon, ready: true },
  { href: "/notes", label: "Notes", icon: StickyNote, ready: true },
  { href: "/achievements", label: "Achievements", icon: Trophy, ready: true },
  { href: "/notifications", label: "Notifications", icon: Bell, ready: true },
];

export default function MorePage() {
  return (
    <div className="space-y-6 animate-fade-up">
      <header>
        <h1 className="font-display text-display-md text-moon">Your spaces</h1>
        <p className="mt-1 text-body text-moon-muted">
          Everything that makes up your universe.
        </p>
      </header>

      <div className="space-y-3">
        {spaces.map(({ href, label, icon: Icon, ready }) => {
          const inner = (
            <div
              className={`glass flex items-center gap-4 p-4 transition-all duration-300 ${
                ready ? "hover:bg-white/10" : "opacity-60"
              }`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-pill bg-white/10 text-dawn-200">
                <Icon size={18} />
              </span>
              <span className="flex-1 text-body text-moon">{label}</span>
              {ready ? (
                <ChevronRight size={18} className="text-moon-faint" />
              ) : (
                <span className="text-[0.65rem] uppercase tracking-wide text-moon-faint">
                  Soon
                </span>
              )}
            </div>
          );
          return ready ? (
            <Link key={href} href={href}>
              {inner}
            </Link>
          ) : (
            <div key={href}>{inner}</div>
          );
        })}
      </div>
    </div>
  );
}
