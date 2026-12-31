import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StateDisplay } from "@/components/ui/state-display";

interface ContentEmptyStateProps {
  programme: string;
  noun: "sessions" | "episodes";
  hasFilters: boolean;
  onClearFilters: () => void;
}

export function ContentEmptyState({
  programme,
  noun,
  hasFilters,
  onClearFilters,
}: ContentEmptyStateProps) {
  if (hasFilters) {
    return (
      <StateDisplay
        variant="no-results"
        title={`No matching ${noun}`}
        description={`No ${programme} ${noun} match your search and filters.`}
        action={
          <Button variant="outline" size="sm" onClick={onClearFilters}>
            Clear filters
          </Button>
        }
      />
    );
  }

  return (
    <StateDisplay
      variant="no-events"
      title={`No ${noun} scheduled yet`}
      description={`New ${programme} ${noun} are listed here with their date and join link.`}
      action={
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/events">See upcoming events</Link>
        </Button>
      }
    />
  );
}
