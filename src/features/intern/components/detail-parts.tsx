import type { ReactNode } from "react";

/** Short values in a row, each under its label. */
export function Facts({
  items,
}: {
  items: [label: string, value: ReactNode][];
}) {
  return (
    <dl className="flex flex-wrap gap-x-6 gap-y-3">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="text-sm font-semibold text-foreground wrap-anywhere">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Longer text under its label. Left out when there is nothing to show. */
export function TextBlock({
  label,
  text,
  detail,
}: {
  label: string;
  text?: string | null;
  detail?: string | null;
}) {
  if (!text?.trim()) return null;
  return (
    <div className="space-y-1">
      <h3 className="text-sm font-semibold text-foreground">{label}</h3>
      <p className="whitespace-pre-wrap text-sm text-foreground wrap-anywhere">
        {text}
      </p>
      {detail && <p className="text-xs text-muted-foreground">{detail}</p>}
    </div>
  );
}
