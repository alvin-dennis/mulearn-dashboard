interface EventCategory {
  id: string;
  name: string;
}

/**
 * The category row for an event type, else "Others", else the first one.
 * event_type is the field that counts. category is a nullable link to a table
 * that repeats the same names, so there may be no match at all.
 */
export function findEventCategory(
  categories: EventCategory[] | undefined,
  eventType: string,
): EventCategory | undefined {
  const bySlug = (...slugs: string[]) =>
    categories?.find(
      ({ name }) =>
        typeof name === "string" &&
        slugs.includes(name.trim().toLowerCase().replace(/\s+/g, "_")),
    );
  return bySlug(eventType) ?? bySlug("others", "other") ?? categories?.[0];
}
