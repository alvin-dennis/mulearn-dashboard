import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getPageNumbers, NumberedPagination } from "./numbered-pagination";

describe("getPageNumbers", () => {
  it.each([
    [1, 1, [1]],
    [2, 4, [1, 2, 3, 4]],
    [1, 9, [1, 2, null, 9]],
    [5, 9, [1, null, 4, 5, 6, null, 9]],
    [4, 9, [1, 2, 3, 4, 5, null, 9]],
  ])("page %i of %i", (current, total, expected) => {
    expect(getPageNumbers(current, total)).toEqual(expected);
  });
});

describe("NumberedPagination", () => {
  it("shows the range and moves between pages", () => {
    const onPageChange = vi.fn();
    render(
      <NumberedPagination
        currentPage={2}
        totalCount={25}
        perPage={10}
        onPageChange={onPageChange}
      />,
    );
    expect(screen.getByText("11–20")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    fireEvent.click(screen.getByRole("button", { name: "Page 3" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Go to previous page" }),
    );
    expect(onPageChange.mock.calls).toEqual([[3], [1]]);
  });
});
