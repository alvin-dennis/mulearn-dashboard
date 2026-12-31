import { Trophy, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function KarmaBadge({
  karma,
  unit = "karma",
}: {
  karma: number;
  unit?: "karma" | "score";
}) {
  const Icon = unit === "score" ? Trophy : Zap;
  return (
    <Badge variant="warning" className="gap-1 tabular-nums">
      <Icon className="size-3" aria-hidden="true" />
      {karma.toLocaleString()}
      <span className="sr-only">{unit}</span>
    </Badge>
  );
}
