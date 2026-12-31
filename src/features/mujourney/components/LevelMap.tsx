import { Star } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { JourneyLevelGroup } from "../utils/journey-tasks";

/** Only the number of tasks matters here, so the profile can pass its own. */
type LevelMapItem = Omit<JourneyLevelGroup, "tasks"> & {
  tasks: readonly unknown[];
};

interface LevelMapProps {
  levels: LevelMapItem[];
  /** Key of the level whose tasks are listed below the map. */
  activeKey?: string;
  /** The learner's level. Badges above it are greyed out. */
  userLevel?: number;
  /** Hidden for visitors, who have no progress to show. */
  showProgress?: boolean;
  onSelect: (key: string) => void;
}

const HIGHEST_BADGE = 7;

// Badge centres in px from the top of the map: 28px badge radius, and every
// second level sits 24px lower (lg:translate-y-6).
const HIGH_Y = 28;
const LOW_Y = 52;
const PATH_HEIGHT = 80;

/** Dotted curves joining neighbouring badges, with a gap around each badge. */
function getPathSegments(count: number): string[] {
  const step = 100 / count;
  const gap = step * 0.32;
  return Array.from({ length: Math.max(count - 1, 0) }, (_, index) => {
    const startX = step * (index + 0.5) + gap;
    const endX = step * (index + 1.5) - gap;
    const middleX = (startX + endX) / 2;
    const [startY, endY] = index % 2 === 0 ? [HIGH_Y, LOW_Y] : [LOW_Y, HIGH_Y];
    return `M ${startX} ${startY} C ${middleX} ${startY}, ${middleX} ${endY}, ${endX} ${endY}`;
  });
}

export function LevelMap({
  levels,
  activeKey,
  userLevel,
  showProgress = true,
  onSelect,
}: LevelMapProps) {
  return (
    <nav
      aria-label="Levels"
      className="rounded-3xl bg-brand-blue/10 px-3 py-4 lg:pt-4 lg:pb-10"
    >
      <div className="relative grid grid-cols-3 gap-y-4 sm:grid-cols-4 lg:flex">
        <svg
          aria-hidden="true"
          viewBox={`0 0 100 ${PATH_HEIGHT}`}
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-0 hidden h-20 w-full text-brand-blue/50 lg:block"
        >
          {getPathSegments(levels.length).map((path) => (
            <path
              key={path}
              d={path}
              fill="none"
              stroke="currentColor"
              strokeWidth={3}
              strokeLinecap="round"
              strokeDasharray="0.1 8"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>

        {levels.map((level, index) => {
          const isActive = level.key === activeKey;
          const isAhead =
            userLevel !== undefined &&
            level.order !== null &&
            level.order > userLevel;
          const count = showProgress
            ? `${level.doneCount}/${level.tasks.length}`
            : `${level.tasks.length} ${level.tasks.length === 1 ? "task" : "tasks"}`;
          return (
            <button
              key={level.key}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelect(level.key)}
              className={cn(
                "group relative flex min-w-0 cursor-pointer flex-col items-center rounded-2xl px-1 text-center outline-none focus-visible:ring-2 focus-visible:ring-ring lg:flex-1",
                index % 2 === 1 && "lg:translate-y-6",
              )}
            >
              {level.order !== null && level.order <= HIGHEST_BADGE ? (
                <Image
                  src={`/images/levels/level${Math.max(level.order, 1)}.webp`}
                  alt=""
                  width={56}
                  height={56}
                  className={cn(
                    "size-14 object-contain transition-transform group-hover:scale-110",
                    isAhead && "opacity-70 grayscale",
                  )}
                />
              ) : (
                <span className="flex size-14 items-center justify-center rounded-full bg-brand-blue text-on-brand transition-transform group-hover:scale-110">
                  <Star className="size-6" />
                </span>
              )}
              <span
                className={cn(
                  "mt-1 text-sm font-semibold group-hover:text-brand-blue",
                  isActive && "text-brand-blue",
                )}
              >
                {level.title}
              </span>
              <span className="text-xs text-muted-foreground">
                {level.subName && !isAhead
                  ? `${level.subName} · ${count}`
                  : count}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
