import { format } from "date-fns";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { formatTime } from "@/lib/datetime";
import type { LearnerNextMeeting } from "../schemas";

type NextMeetingCardProps = {
  /** Undefined until loaded, null when nothing is planned. */
  meeting?: LearnerNextMeeting;
};

const CARD_CLASS =
  "flex flex-col justify-between gap-3 rounded-2xl bg-card p-4 text-foreground";

/** The learner's next circle meeting, inside the blue board. */
export function NextMeetingCard({ meeting }: NextMeetingCardProps) {
  if (meeting === undefined) {
    return <Skeleton className="min-h-44 rounded-2xl bg-on-brand/20" />;
  }

  if (meeting === null) {
    return (
      <div className={CARD_CLASS}>
        {/* Smaller art, so the board doesn't grow when nothing is planned. */}
        <StateDisplay
          variant="no-events"
          size="sm"
          className="gap-2 p-0 [&_img]:max-w-24"
          title="No meeting planned"
          description="Your next circle meeting shows up here."
          action={
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/learning-circle?filter=joined">
                Open my circles
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  const startsAt = new Date(meeting.starts_at);
  const hasDate = !Number.isNaN(startsAt.getTime());

  return (
    <section aria-label="Your next meeting" className={CARD_CLASS}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Your next meeting</h2>
        <Badge variant="success" className="capitalize">
          {meeting.rsvp_status}
        </Badge>
      </div>
      <div className="flex items-center gap-3">
        {hasDate && (
          <div className="w-14 shrink-0 overflow-hidden rounded-xl bg-brand-blue/10 text-center">
            <p className="bg-brand-blue py-0.5 text-xs font-bold text-on-brand uppercase">
              {format(startsAt, "MMM")}
            </p>
            <p className="py-1 font-display text-2xl font-bold text-brand-blue">
              {format(startsAt, "dd")}
            </p>
          </div>
        )}
        <div className="min-w-0">
          <p className="line-clamp-2 text-base leading-tight font-semibold wrap-anywhere">
            {meeting.title}
          </p>
          <p className="truncate text-sm text-muted-foreground">
            {meeting.circle_name}
          </p>
          <p className="text-sm text-muted-foreground">
            {hasDate && `${formatTime(meeting.starts_at)} · `}
            {meeting.duration_minutes} min
          </p>
        </div>
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        <Button asChild variant="outline" size="sm">
          <Link href={`/dashboard/learning-circle/${meeting.circle_id}`}>
            View circle
          </Link>
        </Button>
        {meeting.meeting_link && /^https?:\/\//i.test(meeting.meeting_link) && (
          <Button asChild size="sm">
            <a
              href={meeting.meeting_link}
              target="_blank"
              rel="noopener noreferrer"
            >
              Join meeting
            </a>
          </Button>
        )}
      </div>
    </section>
  );
}
