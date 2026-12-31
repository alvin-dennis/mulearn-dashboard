/**
 * Deterministic pastel gradients shared by the card grids across the app
 * (search learners/mentors/campuses, interest groups) so the palette stays
 * consistent everywhere.
 *
 * Every stop is a translucent token, so the card or page behind shows through
 * and the surface turns dark with the theme, like the `text-foreground` and
 * `text-muted-foreground` labels on it. Keep the alphas low: opaque stops would
 * leave near-white text on a bright fill in dark mode.
 *
 * Values are bare color stops — prefix with `bg-linear-to-br` at the use site.
 */
export const PASTEL_CARD_GRADIENTS = [
  "from-chart-2/35 via-chart-2/15 to-success/20",
  "from-destructive/30 via-destructive/15 to-warning/20",
  "from-chart-1/35 via-chart-1/15 to-chart-2/20",
  "from-chart-4/25 via-warning/20 to-destructive/30",
  "from-chart-3/35 via-chart-3/15 to-chart-2/20",
  "from-chart-5/35 via-chart-5/15 to-chart-1/20",
] as const;

/** Stable gradient for a given seed (muid, campus code, group id, etc.). */
export function pickCardGradient(seed: string): string {
  const sum = Array.from(seed).reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return PASTEL_CARD_GRADIENTS[sum % PASTEL_CARD_GRADIENTS.length];
}
