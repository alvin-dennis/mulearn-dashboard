export type HomeStatsPanelProps = {
  karma?: number;
  weeklyKarma?: number;
  rank?: number | null;
  activeCircles?: number;
  streakDays?: number;
};

/** The learner's numbers as one strip along the bottom of the blue board. */
export function HomeStatsPanel({
  karma,
  weeklyKarma,
  rank = null,
  activeCircles,
  streakDays,
}: HomeStatsPanelProps) {
  const stats = [
    {
      label: "Total Karma",
      value: karma?.toLocaleString() ?? "—",
      note:
        weeklyKarma !== undefined &&
        `${weeklyKarma >= 0 ? "+" : ""}${weeklyKarma.toLocaleString()} this week`,
    },
    { label: "Rank", value: rank != null ? `#${rank.toLocaleString()}` : "—" },
    { label: "Active Circles", value: activeCircles ?? "—" },
    { label: "Streak", value: `${streakDays ?? "—"} days` },
  ];

  return (
    <dl className="grid grid-cols-2 gap-y-4 md:grid-cols-4">
      {stats.map(({ label, value, note }) => (
        <div
          key={label}
          className="flex min-w-0 flex-col border-on-brand/25 even:border-l even:pl-4 md:border-l md:pl-5 md:first:border-l-0 md:first:pl-0"
        >
          <dt className="order-2 text-sm">{label}</dt>
          <dd className="order-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-display text-xl font-bold sm:text-2xl">
              {value}
            </span>
            {note && (
              <span className="rounded-full bg-on-brand/20 px-2 py-0.5 text-xs font-semibold whitespace-nowrap">
                {note}
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
