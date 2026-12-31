"use client";

import { ApiError } from "@/api";
import { getApiResponseError } from "@/hooks/use-get-error";
import { Button } from "./button";
import { StateDisplay } from "./state-display";

/**
 * True when the server answered that the item isn't there. False when it was
 * down, too slow or refused access, so "not found" would be a wrong answer.
 */
export function isNotFoundError(error: unknown): boolean {
  return (
    error instanceof ApiError && (error.status === 404 || error.status === 400)
  );
}

interface QueryErrorStateProps {
  title: string;
  error: unknown;
  onRetry?: () => void;
}

/**
 * A failed query: the backend's own message plus a Retry button. A 403 reads as
 * "no access" with no Retry, because trying again can't change the answer.
 */
export function QueryErrorState({
  title,
  error,
  onRetry,
}: QueryErrorStateProps) {
  const isForbidden = error instanceof ApiError && error.status === 403;

  return (
    <div role="alert" className="w-full">
      <StateDisplay
        variant={isForbidden ? "no-access" : "load-error"}
        size="sm"
        title={isForbidden ? undefined : title}
        description={getApiResponseError(error, {
          fallback: "Something went wrong. Try again.",
        })}
        action={
          onRetry && !isForbidden ? (
            <Button variant="outline" size="sm" onClick={onRetry}>
              Retry
            </Button>
          ) : null
        }
      />
    </div>
  );
}
