import { Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function KarmaBadge({ karma }: { karma: number }) {
  return (
    <Badge variant="warning" className="gap-1 tabular-nums">
      <Zap className="size-3" aria-hidden="true" />
      {karma.toLocaleString()}
      <span className="sr-only">karma</span>
    </Badge>
  );
}
