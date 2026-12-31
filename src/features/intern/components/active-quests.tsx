import {
  BookOpen,
  CalendarDays,
  Check,
  Clock,
  type LucideIcon,
  Star,
  Users,
} from "lucide-react";
import Link from "next/link";

interface QuickAction {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  external?: boolean;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    title: "Daily Timesheet",
    description: "Log today",
    href: "/dashboard/intern/timesheet",
    icon: Clock,
  },
  {
    title: "Task Tracker",
    description: "Track assigned duties and progress",
    href: "/dashboard/intern/tasks",
    icon: Check,
  },
  {
    title: "Monthly Review",
    description: "Reflect on your month",
    href: "/dashboard/intern/monthly-review",
    icon: Star,
  },
  {
    title: "Leave Desk",
    description: "Apply for leave and view your history",
    href: "/dashboard/intern/leave",
    icon: CalendarDays,
  },
  {
    title: "My Team",
    description: "View your team members",
    href: "/dashboard/intern/team",
    icon: Users,
  },
  {
    title: "Playbook",
    description: "Unlock new skills",
    href: "https://mulearn.org/r/internplaybook",
    icon: BookOpen,
    external: true,
  },
];

export function ActiveQuests() {
  return (
    <section aria-label="Quick actions">
      <ul className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
        {QUICK_ACTIONS.map(
          ({ title, description, href, external, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                {...(external && {
                  target: "_blank",
                  rel: "noopener noreferrer",
                })}
                className="flex h-full flex-col rounded-2xl border border-border bg-card p-3 outline-none sm:p-4 transition-colors hover:border-brand-blue focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="mb-3 flex size-11 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-display text-base font-bold text-foreground">
                  {title}
                  {external && (
                    <span className="sr-only"> (opens in a new tab)</span>
                  )}
                </span>
                <span className="text-sm text-muted-foreground">
                  {description}
                </span>
              </Link>
            </li>
          ),
        )}
      </ul>
    </section>
  );
}
