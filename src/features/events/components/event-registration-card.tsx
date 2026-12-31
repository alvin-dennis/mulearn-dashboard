import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatShortDate } from "@/lib/datetime";
import { isHttpUrl } from "../lib/events.url";
import type { EventDetail } from "../types";
import { InterestButton } from "./interest-button";

const DAY_MS = 1000 * 60 * 60 * 24;

function Deadline({ event }: { event: EventDetail }) {
  if (!event.registration_deadline) return null;
  const deadline = new Date(event.registration_deadline).getTime();
  const timeLeft = deadline - Date.now();
  const date = formatShortDate(event.registration_deadline);

  if (timeLeft <= 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Registration closed on {date}
      </p>
    );
  }

  const duration =
    new Date(event.start_datetime).getTime() -
    new Date(event.created_at).getTime();
  const elapsed = Math.max(0, Math.min(100, 100 - (timeLeft / duration) * 100));
  const daysLeft = Math.floor(timeLeft / DAY_MS);

  return (
    <div className="space-y-2 text-sm">
      <p>
        {daysLeft === 0 ? (
          <strong>Closes today</strong>
        ) : (
          <>
            Closes in{" "}
            <strong>
              {daysLeft} {daysLeft === 1 ? "day" : "days"}
            </strong>
          </>
        )}{" "}
        · {date}
      </p>
      <div
        aria-hidden="true"
        className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-warning"
          style={{ width: `${elapsed}%` }}
        />
      </div>
    </div>
  );
}

/** True when the viewer can follow the register link right now. */
export function canRegister(event: EventDetail): boolean {
  const deadline = event.registration_deadline;
  const isClosed = deadline
    ? new Date(deadline).getTime() <= Date.now()
    : false;
  return (
    isHttpUrl(event.registration_url) &&
    !isClosed &&
    event.viewer_can_access_registration
  );
}

// The server closes registration for these whatever the viewer's karma.
const CLOSED_STATUSES = ["cancelled", "completed", "draft"];

/** True when the viewer is blocked by karma, not by the event's status. */
function needsMoreKarma(event: EventDetail): boolean {
  return (
    (event.min_karma ?? 0) > 0 &&
    !event.viewer_can_access_registration &&
    !CLOSED_STATUSES.includes(event.status)
  );
}

function RegisterButton({ event }: { event: EventDetail }) {
  if (canRegister(event) && event.registration_url) {
    return (
      // On phones the bar at the bottom of the screen has this button.
      <Button asChild className="max-md:hidden">
        <a
          href={event.registration_url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Register Now
        </a>
      </Button>
    );
  }

  const deadline = event.registration_deadline;
  if (!isHttpUrl(event.registration_url)) {
    return <Button disabled>Registration Unavailable</Button>;
  }
  if (deadline && new Date(deadline).getTime() <= Date.now()) {
    return <Button disabled>Registration Closed</Button>;
  }
  return (
    <Button disabled>
      {needsMoreKarma(event)
        ? "Karma Requirement Not Met"
        : "Registration Unavailable"}
    </Button>
  );
}

export function EventRegistrationCard({ event }: { event: EventDetail }) {
  const minKarma = event.min_karma ?? 0;

  return (
    <Card className="gap-3 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle className="text-base">
          <h2>Registration</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Deadline event={event} />

        {minKarma > 0 && (
          <p className="flex flex-wrap items-center gap-2 text-sm">
            {event.viewer_can_access_registration ? (
              <Badge variant="success" className="gap-1">
                <Check className="size-3" aria-hidden="true" /> Eligible
              </Badge>
            ) : (
              needsMoreKarma(event) && (
                <Badge variant="warning">Need more karma</Badge>
              )
            )}
            Needs {minKarma.toLocaleString()} karma
          </p>
        )}

        {!event.viewer_can_access_registration &&
          event.viewer_access_blocked_reason && (
            <p className="text-sm text-muted-foreground">
              {event.viewer_access_blocked_reason}
            </p>
          )}

        <div className="flex flex-wrap gap-2">
          <RegisterButton event={event} />
          <InterestButton
            eventId={event.id}
            status={event.viewer_interest_status}
            count={event.interest_count}
          />
        </div>
      </CardContent>
    </Card>
  );
}
