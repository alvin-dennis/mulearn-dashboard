import { ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatEventDateTime } from "../hooks";
import { formatScopeLabel, getOrganizerName } from "../lib/event-display";
import { isHttpUrl } from "../lib/events.url";
import type { EventDetail } from "../types";

/** The settings of a cancelled event, which can no longer be edited. */
export function EventDetailsCard({ event }: { event: EventDetail }) {
  const details = [
    { label: "Organizer", value: getOrganizerName(event.organizer) },
    {
      label: "Scope",
      value:
        event.scope_ig?.name ||
        event.scope_org?.title ||
        (event.scope ? formatScopeLabel(event.scope) : "Not set"),
    },
    { label: "Category", value: event.category_name || "Not set" },
    { label: "Online Link", value: event.venue.online_link || "Not set" },
    { label: "Platform", value: event.venue.platform || "Not set" },
    { label: "Min Karma", value: event.min_karma?.toLocaleString() || "0" },
    {
      label: "User Limit",
      value: event.user_limit ? event.user_limit.toLocaleString() : "Unlimited",
    },
    { label: "Registration URL", value: event.registration_url || "Not set" },
    {
      label: "Registration Deadline",
      value: formatEventDateTime(event.registration_deadline),
    },
    { label: "Collaboration", value: event.is_collaboration ? "Yes" : "No" },
    { label: "Featured", value: event.is_featured ? "Yes" : "No" },
  ];

  return (
    <Card className="gap-4 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle className="text-base">
          <h2>Event Details</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
          {details.map(({ label, value }) => (
            <div key={label} className="space-y-0.5">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-semibold text-foreground wrap-anywhere">
                {isHttpUrl(value) ? (
                  <a
                    href={value}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-brand-blue underline underline-offset-2"
                  >
                    {value}
                    <ExternalLink
                      className="size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </a>
                ) : (
                  value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
