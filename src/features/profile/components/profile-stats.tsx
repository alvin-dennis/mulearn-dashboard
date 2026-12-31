/**
 * Profile Stats Component
 *
 * 📍 src/features/profile/components/profile-stats.tsx
 *
 * Karma, rank, level and grit as four cards.
 */

import { Flame, Trophy, Zap } from "lucide-react";
import Image from "next/image";
import { StatIcon, StatPanel } from "@/components/ui/stat-panel";
import type { UserProfile } from "../schemas";
import {
  getGritLabel,
  getLevelMessage,
  MAX_LEVEL,
  parseLevelNumber,
} from "../utils/level.utils";

interface ProfileStatsProps {
  profile: UserProfile;
  monthDifference: number;
}

const RING_RADIUS = 21;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

/** The grit score as a ring. The number itself is beside it. */
function GritRing({ value }: { value: number }) {
  return (
    <div
      aria-hidden="true"
      className="relative flex size-12 shrink-0 items-center justify-center text-brand-blue"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 48 48"
        className="absolute inset-0 -rotate-90"
      >
        <circle
          cx={24}
          cy={24}
          r={RING_RADIUS}
          fill="none"
          strokeWidth={5}
          className="stroke-muted"
        />
        <circle
          cx={24}
          cy={24}
          r={RING_RADIUS}
          fill="none"
          strokeWidth={5}
          strokeDasharray={RING_LENGTH}
          strokeDashoffset={RING_LENGTH * (1 - value / 100)}
          className="stroke-brand-blue"
        />
      </svg>
      <Flame className="size-4" />
    </div>
  );
}

export function ProfileStats({ profile, monthDifference }: ProfileStatsProps) {
  const karma = profile.karma ?? 0;
  const rank = profile.rank ?? 0;
  const level = parseLevelNumber(profile.level);
  const grit = Math.min(100, Math.max(0, Math.round(profile.grit ?? 0)));

  const avgKarma =
    monthDifference > 0 ? Math.round(karma / monthDifference) : 0;

  // Percentile is intentionally not shown: the API's get_percentile mixes
  // Wallet and User counts and can return negative values ("Top -0.1%").
  return (
    <StatPanel
      label="Progress"
      stats={[
        {
          label: "Total Karma",
          value: karma.toLocaleString(),
          detail: `avg ${avgKarma.toLocaleString()}/month since joining`,
          visual: <StatIcon icon={Zap} />,
        },
        {
          label: "Global Rank",
          value: `#${rank ? rank.toLocaleString() : "-"}`,
          visual: <StatIcon icon={Trophy} />,
        },
        {
          label: "Current Level",
          value: `Level ${level}`,
          detail: getLevelMessage(profile.level),
          visual: (
            <Image
              src={`/images/levels/level${Math.min(level, MAX_LEVEL)}.webp`}
              alt=""
              width={56}
              height={56}
              loading="eager"
              className="size-12 shrink-0 object-contain sm:size-14"
            />
          ),
        },
        {
          label: "Grit Meter",
          value: `${grit}/100`,
          detail: `${getGritLabel(grit)} · shifts daily with activity`,
          visual: <GritRing value={grit} />,
        },
      ]}
    />
  );
}
