import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InternDateInput } from "./intern-date-input";

describe("InternDateInput", () => {
  it("sends the date as YYYY-MM-DD, without a time", () => {
    const onChange = vi.fn();
    render(
      <InternDateInput
        aria-label="Deadline"
        value="2026-11-15"
        onChange={onChange}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Deadline" });
    expect(trigger).toHaveTextContent("15 Nov 2026");

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(onChange).toHaveBeenCalledWith("2026-11-15");
  });

  it("sends an empty string when cleared", () => {
    const onChange = vi.fn();
    render(
      <InternDateInput
        aria-label="Deadline"
        value="2026-11-15"
        onChange={onChange}
        clearable
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Deadline" }));
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onChange).toHaveBeenCalledWith("");
  });
});
