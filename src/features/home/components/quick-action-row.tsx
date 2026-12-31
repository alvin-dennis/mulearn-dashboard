import {
  CalendarDays,
  FolderKanban,
  Map as MapIcon,
  Users,
} from "lucide-react";
import Link from "next/link";

type QuickActionRowProps = {
  /** Undefined until the count is known. */
  circleCount?: number;
};

export function QuickActionRow({ circleCount }: QuickActionRowProps) {
  const actions = [
    {
      id: "mujourney",
      label: "µJourney",
      sub: "Track your progress",
      href: "/dashboard/mujourney",
      icon: MapIcon,
    },
    {
      id: "my-circles",
      label: "My Circles",
      sub:
        circleCount === undefined
          ? "Open your circles"
          : `${circleCount} active circle${circleCount !== 1 ? "s" : ""}`,
      href: "/dashboard/learning-circle?filter=joined",
      icon: Users,
    },
    {
      id: "events",
      label: "Events",
      sub: "Discover upcoming events",
      href: "/dashboard/events",
      icon: CalendarDays,
    },
    {
      id: "projects",
      label: "Projects",
      sub: "Browse and publish projects",
      href: "/dashboard/projects",
      icon: FolderKanban,
    },
  ] as const;

  return (
    <nav aria-label="Shortcuts">
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {actions.map(({ id, label, sub, href, icon: Icon }) => (
          <li key={id}>
            <Link
              href={href}
              className="group flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-4 outline-none transition-colors hover:border-brand-blue focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center sm:p-3"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-foreground group-hover:text-brand-blue">
                  {label}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {sub}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
