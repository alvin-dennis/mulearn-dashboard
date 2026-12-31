"use client";

import { useInternOverview, useLeaderboardMe } from "../hooks/use-intern";
import { formatTeam } from "../utils/intern-helpers";

/** One line under the overview: team, tasks and rank. */
export function InternFootnote() {
  const { data: overview } = useInternOverview();
  const { data: meRank } = useLeaderboardMe();

  if (!overview) return null;

  const tasks = overview.completed_tasks;
  const facts = [
    `${tasks.toLocaleString()} completed ${tasks === 1 ? "task" : "tasks"}`,
    meRank?.rank &&
      `Rank ${meRank.rank}${overview.total_interns ? ` of ${overview.total_interns} interns` : ""}`,
  ].filter(Boolean);

  return (
    <p className="text-sm text-foreground">
      {overview.team && (
        <>
          Currently in <strong>{formatTeam(overview.team)}</strong> ·{" "}
        </>
      )}
      {facts.join(" · ")}
    </p>
  );
}
