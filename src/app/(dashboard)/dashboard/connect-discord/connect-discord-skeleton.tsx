import { Skeleton } from "@/components/ui/skeleton";

export function ConnectDiscordSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <Skeleton className="h-64 w-full rounded-3xl sm:h-52" />
      <div className="grid gap-4 xl:grid-cols-3">
        <Skeleton className="h-80 w-full rounded-2xl xl:col-span-2" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    </div>
  );
}
