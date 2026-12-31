import { AlertTriangle, RotateCcw } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface SectionErrorFallbackProps {
  error: unknown;
  resetErrorBoundary: () => void;
}

export function SectionErrorFallback({
  error,
  resetErrorBoundary,
}: SectionErrorFallbackProps) {
  const err = error instanceof Error ? error : new Error(String(error));

  return (
    <div
      role="alert"
      className="flex min-h-75 flex-col items-center justify-center rounded-2xl border border-border bg-card p-8 text-center text-card-foreground"
    >
      <div className="mb-4 rounded-full bg-warning/10 p-4">
        <AlertTriangle className="size-8 text-warning" aria-hidden="true" />
      </div>
      <h2 className="mb-2 text-lg font-semibold">This part didn't load</h2>
      <p className="mb-6 max-w-sm text-sm text-muted-foreground">
        Try again. If it keeps happening, go back to Home and let the µLearn
        team know on Discord.
      </p>

      {process.env.NODE_ENV === "development" && (
        <div className="mb-6 max-h-32 w-full max-w-lg overflow-auto rounded bg-muted p-2 text-xs">
          <code className="break-all text-destructive">{err.message}</code>
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={resetErrorBoundary}>
          <RotateCcw className="size-4" />
          Try again
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard">Go to Home</Link>
        </Button>
      </div>
    </div>
  );
}
