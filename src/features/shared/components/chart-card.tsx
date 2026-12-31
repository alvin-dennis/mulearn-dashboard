import { BarList, type BarListItem } from "@/components/ui/bar-list";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";

interface ChartCardProps {
  title: string;
  description: string;
  /** Undefined until the data has loaded. */
  items?: BarListItem[];
  error?: unknown;
  onRetry: () => void;
  emptyTitle: string;
  emptyDescription: string;
}

/** One bar chart with its loading, failed and empty states. */
export function ChartCard({
  title,
  description,
  items,
  error,
  onRetry,
  emptyTitle,
  emptyDescription,
}: ChartCardProps) {
  return (
    <Card className="gap-4 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {items ? (
          items.length > 0 ? (
            <BarList label={title} items={items} />
          ) : (
            <StateDisplay
              variant="no-results"
              size="sm"
              className="py-2"
              title={emptyTitle}
              description={emptyDescription}
            />
          )
        ) : error ? (
          <QueryErrorState
            title={`Couldn't load ${title}`}
            error={error}
            onRetry={onRetry}
          />
        ) : (
          <div className="space-y-3" aria-busy="true">
            {["w-full", "w-4/5", "w-3/5", "w-2/3", "w-2/5"].map((width) => (
              <Skeleton key={width} className={`h-5 rounded-full ${width}`} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
