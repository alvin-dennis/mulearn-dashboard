import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-brand-blue/10 dark:bg-brand-blue/25",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
