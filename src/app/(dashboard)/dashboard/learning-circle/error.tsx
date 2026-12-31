"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { StateDisplay } from "@/components/ui/state-display";
import { errorLogger } from "@/lib/error-handling/error-logging.service";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function LearningCircleError({ error, reset }: ErrorProps) {
  useEffect(() => {
    errorLogger.logError(error, { digest: error.digest });
  }, [error]);

  return (
    <div role="alert">
      <StateDisplay
        variant="load-error"
        titleAs="h1"
        action={
          <Button variant="outline" onClick={reset}>
            Retry
          </Button>
        }
      />
    </div>
  );
}
