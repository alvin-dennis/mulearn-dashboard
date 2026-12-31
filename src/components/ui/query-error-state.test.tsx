import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "@/api";
import { QueryErrorState } from "./query-error-state";

describe("QueryErrorState", () => {
  it("shows the title and retries on click", () => {
    const onRetry = vi.fn();
    render(
      <QueryErrorState
        title="We couldn't load tasks"
        error={new ApiError(500, "Server error")}
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "We couldn't load tasks",
    );
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("reads as no access on a 403, without a Retry", () => {
    render(
      <QueryErrorState
        title="We couldn't load tasks"
        error={new ApiError(403, "Forbidden")}
        onRetry={() => {}}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "You don't have access to this yet",
    );
    expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
  });
});
