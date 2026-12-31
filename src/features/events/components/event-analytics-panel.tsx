import { CalendarCheck, Repeat, Star, Ticket, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatIcon, StatPanel } from "@/components/ui/stat-panel";
import type { EventAnalyticsPanelProps, EventAnalyticsSummary } from "../types";

/** The Analytics tab. Engagement stays out until it loads. */
export function EventAnalyticsPanel({
  interestCount,
  analytics,
}: EventAnalyticsPanelProps) {
  const satisfaction = analytics?.learner_satisfaction;

  return (
    <StatPanel
      label="Event analytics"
      stats={[
        {
          label: "People Going",
          value: interestCount.toLocaleString(),
          visual: <StatIcon icon={Users} />,
          detail: analytics && (
            <>
              <span>{analytics.total_rsvps ?? 0}</span> RSVPs
            </>
          ),
        },
        ...(analytics
          ? [
              {
                label: "Attended",
                value: analytics.total_attendance ?? 0,
                visual: <StatIcon icon={CalendarCheck} />,
                detail: (
                  <>
                    <span>{analytics.repeat_attendees ?? 0}</span> repeat
                    attendees
                  </>
                ),
              },
              {
                label: "Attendance rate",
                value: analytics.attendance_rate ?? "-",
                visual: <StatIcon icon={Repeat} />,
              },
              {
                label: "Satisfaction",
                value:
                  satisfaction?.average_rating != null &&
                  satisfaction.rating_count > 0
                    ? `${satisfaction.average_rating.toFixed(1)} (${satisfaction.rating_count})`
                    : "No ratings yet",
                visual: <StatIcon icon={Star} />,
              },
            ]
          : []),
      ]}
    />
  );
}

const RING = 2 * Math.PI * 20;

function RingRow({
  percent,
  label,
  detail,
}: {
  percent: number;
  label: string;
  detail: string;
}) {
  const filled = (Math.min(Math.max(percent, 0), 100) / 100) * RING;
  return (
    <li className="flex items-center gap-3">
      <span className="relative flex size-14 shrink-0 items-center justify-center">
        <svg
          viewBox="0 0 48 48"
          className="absolute inset-0 -rotate-90"
          aria-hidden="true"
        >
          <circle
            cx="24"
            cy="24"
            r="20"
            fill="none"
            strokeWidth="4"
            className="stroke-brand-blue/15"
          />
          <circle
            cx="24"
            cy="24"
            r="20"
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={`${filled} ${RING}`}
            className="stroke-brand-blue"
          />
        </svg>
        <span className="text-xs font-bold text-foreground">
          {Math.round(percent)}%
        </span>
      </span>
      <span className="min-w-0 text-sm">
        <span className="block font-semibold text-foreground">{label}</span>
        <span className="block text-muted-foreground">{detail}</span>
      </span>
    </li>
  );
}

interface EventAnalyticsCardProps {
  analytics: EventAnalyticsSummary;
  /** 0 means there is no limit. */
  userLimit: number;
}

/** The short version, beside the form. */
export function EventAnalyticsCard({
  analytics,
  userLimit,
}: EventAnalyticsCardProps) {
  const rsvps = analytics.total_rsvps ?? 0;
  const attended = analytics.total_attendance ?? 0;
  const repeat = analytics.repeat_attendees ?? 0;

  return (
    <Card className="gap-3 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle className="text-base">
          <h2>Analytics</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {userLimit > 0 ? (
            <RingRow
              percent={(rsvps / userLimit) * 100}
              label="RSVPs"
              detail={`${rsvps} of ${userLimit} places`}
            />
          ) : (
            <li className="flex items-center gap-3 text-sm">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
                <Ticket className="size-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-semibold text-foreground">
                  RSVPs
                </span>
                <span className="block text-muted-foreground">
                  {rsvps}, no limit
                </span>
              </span>
            </li>
          )}
          <RingRow
            percent={Number.parseFloat(analytics.attendance_rate ?? "") || 0}
            label="Attendance rate"
            detail={`${attended} attended`}
          />
          <RingRow
            percent={attended > 0 ? (repeat / attended) * 100 : 0}
            label="Repeat attendees"
            detail={`${repeat} came before`}
          />
        </ul>
      </CardContent>
    </Card>
  );
}
