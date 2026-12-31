import { ChevronLeft } from "lucide-react";
import Link from "next/link";

export function BackLink({
  href,
  children,
}: {
  href: string;
  children: string;
}) {
  return (
    <Link
      href={href}
      // Same look as the shared BackLink, which always starts with "Back to".
      className="inline-flex min-h-8 w-fit items-center gap-1 rounded-full pr-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ChevronLeft className="size-4" aria-hidden />
      {children}
    </Link>
  );
}
