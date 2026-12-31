import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface ManagementRowItem {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  /** Token classes for the icon tile, e.g. "bg-success/15 text-success". */
  iconBg: string;
}

/** Bordered group of ManagementRow links, shared by the hub and its modules. */
export function ManagementList({ children }: { children: ReactNode }) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-2xl border bg-card">
      {children}
    </ul>
  );
}

export function ManagementRow({
  item,
  note,
}: {
  item: ManagementRowItem;
  /** Small extra line, e.g. the modules a page belongs to. */
  note?: string;
}) {
  return (
    <li>
      <Link
        href={item.href}
        className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-lg",
            item.iconBg,
          )}
        >
          <item.icon className="size-4" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-foreground">
            {item.title}
          </span>
          <span className="line-clamp-2 text-sm text-muted-foreground sm:line-clamp-1">
            {item.description}
          </span>
          {note && (
            <span className="block text-xs text-muted-foreground">{note}</span>
          )}
        </span>
        <ChevronRight
          className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
          aria-hidden
        />
      </Link>
    </li>
  );
}
