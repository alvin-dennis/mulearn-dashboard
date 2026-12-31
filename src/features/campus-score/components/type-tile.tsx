import {
  HandHeart,
  Heart,
  type LucideIcon,
  Rocket,
  UsersRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { SubmissionType } from "../schemas";

/** One icon and colour per type of work, the same on every page. */
export const TYPE_ICONS: Record<SubmissionType, LucideIcon> = {
  LC: UsersRound,
  MUMENT: Rocket,
  IP: Heart,
  CVP: HandHeart,
};

const TYPE_COLOURS: Record<SubmissionType, string> = {
  LC: "bg-brand-blue/10 text-brand-blue",
  MUMENT: "bg-warning/10 text-warning",
  IP: "bg-brand-purple/10 text-brand-purple",
  CVP: "bg-success/10 text-success",
};

export function TypeTile({
  type,
  className,
}: {
  type: SubmissionType;
  className?: string;
}) {
  const Icon = TYPE_ICONS[type];
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl",
        TYPE_COLOURS[type],
        className,
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
    </span>
  );
}
