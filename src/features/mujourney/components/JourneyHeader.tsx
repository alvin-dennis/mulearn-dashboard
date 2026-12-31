/**
 * Journey Header Component
 *
 * 📍 src/features/mujourney/components/JourneyHeader.tsx
 *
 * Header with title and metadata
 */

interface JourneyHeaderProps {
  title?: string;
  subtitle?: string;
}

export function JourneyHeader({
  title = "µJourney",
  subtitle = "Your Learning Path",
}: JourneyHeaderProps) {
  return (
    <div className="min-w-0">
      <h1 className="text-3xl font-bold tracking-tight wrap-break-word text-brand-blue">
        {title}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
    </div>
  );
}
