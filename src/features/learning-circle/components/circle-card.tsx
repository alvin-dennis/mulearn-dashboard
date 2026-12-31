/**
 * Circle Card Component
 *
 * 📍 src/features/learning-circle/components/circle-card.tsx
 *
 * Bold widget-style cards with distinct category backgrounds,
 * decorative shapes, and strong visual hierarchy.
 */

"use client";

import {
  BarChart3,
  Blocks,
  Clock,
  Cloud,
  Code2,
  Cpu,
  Database,
  Globe,
  Loader2,
  Palette,
  Plus,
  Shield,
  Smartphone,
  Users,
} from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { RemoteImage } from "@/components/ui/remote-image";
import { useIsCirclePendingJoin, useJoinCircle } from "../hooks";
import type { LearningCircle, MemberInfo } from "../schemas";

/* ─── Category theme system — bold, visible backgrounds ─── */

interface CategoryTheme {
  /** Token colour the card's background, pill and title hover derive from. */
  accent: string;
  icon: typeof Cloud;
}

// Mixes fill the hues (indigo, sky, orange) that have no token of their own.
const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  cloud: { accent: "var(--chart-2)", icon: Cloud },
  devops: {
    accent: "color-mix(in srgb, var(--chart-1) 50%, var(--chart-2))",
    icon: Cloud,
  },
  web: { accent: "var(--success)", icon: Code2 },
  product: { accent: "var(--chart-1)", icon: BarChart3 },
  design: {
    accent: "color-mix(in srgb, var(--warning) 60%, var(--destructive))",
    icon: Palette,
  },
  mobile: {
    accent: "color-mix(in srgb, var(--chart-2) 50%, var(--chart-3))",
    icon: Smartphone,
  },
  ai: { accent: "var(--chart-5)", icon: Cpu },
  cyber: { accent: "var(--destructive)", icon: Shield },
  data: { accent: "var(--chart-4)", icon: Database },
  iot: { accent: "var(--chart-3)", icon: Blocks },
};

const DEFAULT_THEME: CategoryTheme = {
  accent: "var(--muted-foreground)",
  icon: Globe,
};

function getTheme(ig: string): CategoryTheme {
  const lower = ig.toLowerCase();
  for (const [key, theme] of Object.entries(CATEGORY_THEMES)) {
    if (lower.includes(key)) return theme;
  }
  const themes = Object.values(CATEGORY_THEMES);
  const hash = ig.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return themes[hash % themes.length] ?? DEFAULT_THEME;
}

/* ─── Stacked avatar placeholders ─── */

const AVATAR_COLORS = [
  "bg-chart-1/30",
  "bg-chart-3/30",
  "bg-chart-2/30",
  "bg-chart-5/30",
  "bg-chart-4/30",
];

function StackedAvatars({
  count,
  members,
}: {
  count: number;
  members: MemberInfo[];
}) {
  if (count === 0) {
    return (
      <span className="flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground">
        <Users className="h-3.5 w-3.5" />
        No members
      </span>
    );
  }

  const shown = Math.min(count, 4);
  const overflow = count - shown;
  const shownMembers = members.slice(0, shown);

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center">
        {shownMembers.map((member, i) => (
          <div
            key={member.id}
            className={`relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border-[2px] border-card text-[10px] font-bold text-foreground shadow-sm ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}
            style={{ marginLeft: i > 0 ? "-6px" : "0", zIndex: shown - i }}
            title={member.full_name}
          >
            <RemoteImage
              src={member.profile_pic}
              alt={member.full_name}
              fill
              sizes="28px"
              className="object-cover"
              fallback={member.full_name.charAt(0).toUpperCase()}
            />
          </div>
        ))}
        {overflow > 0 && (
          <div
            className="relative flex h-7 w-7 items-center justify-center rounded-full border-[2px] border-card bg-foreground text-[10px] font-bold text-background shadow-sm"
            style={{ marginLeft: "-6px", zIndex: 0 }}
          >
            +{overflow}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Component ─── */

interface CircleCardProps {
  circle: LearningCircle;
  /**
   * Force-hide the Join button regardless of the circle's `is_joined` /
   * `is_creator` flags. Use this when the card is rendered from a list that
   * is *already* scoped to the current user's own circles (e.g. the "My
   * Circles" filter, backed by the user-circles endpoint) — that endpoint
   * doesn't reliably echo back `is_joined`/`is_creator` per item, so
   * membership must be inferred from which list the card came from instead.
   */
  hideJoin?: boolean;
}

export function CircleCard({ circle, hideJoin = false }: CircleCardProps) {
  const theme = getTheme(circle.ig);
  const CategoryIcon = theme.icon;
  const joinCircle = useJoinCircle();
  const isPendingJoinHook = useIsCirclePendingJoin(circle.id);

  const statusStr = (circle.status || "").toLowerCase();
  const isJoined =
    statusStr === "joined" ||
    statusStr === "lead" ||
    statusStr === "owner" ||
    circle.is_joined ||
    circle.is_creator;
  const isPendingJoin =
    !isJoined && (statusStr === "pending" || isPendingJoinHook);
  const canJoin = !hideJoin && !isJoined && !isPendingJoin;

  const memberCount = circle.total_members || circle.attendees?.length || 0;
  const members = circle.member_info ?? [];

  const handleJoin = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    joinCircle.mutate(circle.id);
  };

  return (
    <Link href={`/dashboard/learning-circle/${circle.id}`}>
      <div
        className="group relative overflow-hidden rounded-[22px] bg-card bg-linear-to-br
          from-(--circle-accent)/12 via-(--circle-accent)/6 to-(--circle-accent)/2
          border border-border/60
          shadow-[0_2px_8px] shadow-overlay/6
          transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
          hover:-translate-y-1.5 hover:shadow-[0_20px_50px] hover:shadow-overlay/10"
        style={
          {
            "--circle-accent": theme.accent,
            "--circle-text":
              "color-mix(in srgb, var(--circle-accent) 75%, var(--foreground))",
            fontFamily:
              "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
            fontFeatureSettings: "'cv02', 'cv03', 'cv04'",
          } as CSSProperties
        }
      >
        {/* Decorative background shapes */}
        <div
          className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full opacity-[0.07] blur-xl"
          style={{ backgroundColor: theme.accent }}
        />
        <div
          className="pointer-events-none absolute -bottom-4 -left-4 h-20 w-20 rounded-full opacity-[0.05] blur-lg"
          style={{ backgroundColor: theme.accent }}
        />
        {/* Large watermark icon */}
        <div className="pointer-events-none absolute bottom-3 right-3 opacity-[0.04]">
          <CategoryIcon
            className="h-20 w-20"
            style={{ color: theme.accent }}
            strokeWidth={1}
          />
        </div>

        <div className="relative p-5 pb-5">
          {/* Header: Category pill + Join button / Status badge */}
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-card/80 px-3 py-1.5 text-[11px] font-bold tracking-wide text-(color:--circle-text) uppercase shadow-sm backdrop-blur-sm">
              <CategoryIcon className="h-3 w-3" />
              {circle.ig}
            </span>

            {isPendingJoin ? (
              <span className="relative z-10 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold tracking-wide uppercase shadow-sm bg-card/80 backdrop-blur-sm text-warning">
                <Clock className="h-3 w-3" />
                Requested
              </span>
            ) : canJoin ? (
              <button
                type="button"
                onClick={handleJoin}
                disabled={joinCircle.isPending}
                className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full
                  bg-card/90 dark:bg-muted/40 dark:hover:bg-muted/60 dark:text-foreground
                  backdrop-blur-sm text-muted-foreground shadow-sm
                  border border-border/60
                  transition-all duration-200
                  hover:shadow-md hover:scale-110
                  active:scale-95 disabled:opacity-40"
                title="Join circle"
                aria-label="Join circle"
              >
                {joinCircle.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" strokeWidth={2.5} />
                )}
              </button>
            ) : null}
          </div>

          {/* Circle name — large, bold */}
          <h4 className="mt-5 text-[18px] font-extrabold leading-snug tracking-[-0.02em] text-foreground line-clamp-2 transition-colors duration-200 group-hover:text-(color:--circle-text)">
            {circle.title}
          </h4>

          {/* Separator — thin colored bar */}
          <div
            className="mt-3 h-[3px] w-10 rounded-full"
            style={{ backgroundColor: theme.accent, opacity: 0.3 }}
          />

          {/* Footer: Organization + member count + Stacked avatars */}
          <div className="mt-4 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="inline-flex min-w-0 items-center truncate rounded-full bg-card/60 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground shadow-sm backdrop-blur-sm">
                {circle.org || "Open"}
              </span>
              <span className="shrink-0 text-[12px] font-bold text-(color:--circle-text)">
                {memberCount} {memberCount === 1 ? "member" : "members"}
              </span>
            </div>
            <div className="shrink-0">
              <StackedAvatars count={memberCount} members={members} />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
