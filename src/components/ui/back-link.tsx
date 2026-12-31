import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface BackLinkProps {
  href: string;
  /** Where it leads, e.g. "Learning circles". */
  children: string;
  className?: string;
}

/** The one back link: sits above the page title and names its destination. */
export function BackLink({ href, children, className }: BackLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-h-8 w-fit items-center gap-1 rounded-full pr-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <ChevronLeft className="size-4" aria-hidden />
      Back to {children}
    </Link>
  );
}
