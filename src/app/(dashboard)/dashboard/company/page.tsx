import {
  BarChart2,
  Briefcase,
  Calendar,
  ChevronRight,
  ClipboardList,
  Handshake,
  HeartHandshake,
  Layers,
  type LucideIcon,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Company Dashboard",
  description:
    "Manage your Company Jobs, Tasks, Collaborations, and Community Engagement",
};

interface CompanyLink {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
}

const LINK_GROUPS: { id: string; label: string; links: CompanyLink[] }[] = [
  {
    id: "hiring",
    label: "Hiring",
    links: [
      {
        title: "Jobs and gigs",
        description: "Post openings and review applicants.",
        href: "/dashboard/company/jobs",
        icon: Briefcase,
      },
      {
        title: "Analytics",
        description: "See job views, applications and hires.",
        href: "/dashboard/company/analytics",
        icon: BarChart2,
      },
    ],
  },
  {
    id: "community",
    label: "Community",
    links: [
      {
        title: "Tasks",
        description: "Create tasks and track their approval.",
        href: "/dashboard/company/tasks",
        icon: ClipboardList,
      },
      {
        title: "Mentors",
        description: "Nominate mentors from your company.",
        href: "/dashboard/company/mentors",
        icon: Users,
      },
      {
        title: "Events",
        description: "Create events and see who's interested.",
        href: "/dashboard/manage-events",
        icon: Calendar,
      },
      {
        title: "Collaborations",
        description: "Partner with campuses and interest groups.",
        href: "/dashboard/company/collaborations",
        icon: Handshake,
      },
      {
        title: "Interest group sponsorships",
        description: "Sponsor an interest group and see its activity.",
        href: "/dashboard/company/ig-sponsorship",
        icon: Zap,
      },
    ],
  },
  {
    id: "manage",
    label: "Manage",
    links: [
      {
        title: "Co-admins",
        description: "Invite colleagues to help run the company.",
        href: "/dashboard/company/admin",
        icon: ShieldCheck,
      },
      {
        title: "Impact and feedback",
        description: "See your reach and what learners say.",
        href: "/dashboard/company/feedback",
        icon: HeartHandshake,
      },
      {
        title: "Event templates",
        description: "Save event details you use often.",
        href: "/dashboard/company/event-templates",
        icon: Layers,
      },
    ],
  },
];

export default function CompanyDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Company Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Hire, work with the community and manage your company.
        </p>
      </div>

      <div className="max-w-3xl space-y-6">
        {LINK_GROUPS.map((group) => (
          <section
            key={group.id}
            aria-labelledby={`company-${group.id}`}
            className="space-y-2"
          >
            <h2
              id={`company-${group.id}`}
              className="text-sm font-semibold text-foreground"
            >
              {group.label}
            </h2>
            <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
              {group.links.map(({ title, description, href, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  >
                    <Icon
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-foreground">
                        {title}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {description}
                      </span>
                    </span>
                    <ChevronRight
                      className="size-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
