import type { EventDetail, EventListItem, OrganizerInfo } from "../types";

/** Some events only carry the slug: "tech_talk" becomes "Tech talk". */
export function formatTypeLabel(label: string): string {
  const text = label.replace(/_/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "global_ig" becomes "Global IG". */
export function formatScopeLabel(scope: string): string {
  return scope
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .replace(/\bIg\b/g, "IG");
}

export function getOrganizerName(organizer?: OrganizerInfo | null): string {
  const type = organizer?.type ?? organizer?.organiser_type;
  const ig = organizer?.ig ?? organizer?.organiser_ig;
  const campus = organizer?.campus ?? organizer?.organiser_campus;
  const company = organizer?.company ?? organizer?.organiser_company;
  const campusName = campus?.title ?? campus?.name;

  if (type === "global_ig") return ig?.name ?? "Global IG";
  if (type === "campus_ig") {
    return ig?.name && campusName
      ? `${ig.name} @ ${campusName}`
      : (organizer?.campus_ig?.name ?? "Campus IG");
  }
  if (type === "campus") return campusName ?? "Campus";
  if (type === "company") return company?.title ?? company?.name ?? "Company";
  return "µLearn";
}

/** The event's own cluster, or else its organiser's. */
export function getEventCluster(
  event: Pick<EventListItem | EventDetail, "event_scope" | "organizer">,
): string | undefined {
  const { ig, organiser_ig: organiserIg } = event.organizer ?? {};
  return (
    event.event_scope ||
    ig?.cluster ||
    organiserIg?.cluster ||
    ig?.category ||
    organiserIg?.category ||
    undefined
  );
}

export type EventPhase = "upcoming" | "live" | "ended";

export function getEventPhase(event: {
  start_datetime: string;
  end_datetime: string;
}): EventPhase {
  const now = Date.now();
  if (new Date(event.end_datetime).getTime() < now) return "ended";
  return new Date(event.start_datetime).getTime() > now ? "upcoming" : "live";
}
