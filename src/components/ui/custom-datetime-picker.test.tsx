import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CustomDateTimePicker } from "./custom-datetime-picker";
import { Label } from "./label";

describe("CustomDateTimePicker", () => {
  it("shows a saved date as '15 Nov 2026' without a time", () => {
    render(
      <CustomDateTimePicker hideTime value="2026-11-15" onChange={vi.fn()} />,
    );
    expect(screen.getByRole("button")).toHaveTextContent(/^15 Nov 2026$/);
  });

  it("shows the time and its time zone when it has one", () => {
    render(
      <CustomDateTimePicker value="2026-11-15T14:30" onChange={vi.fn()} />,
    );
    expect(screen.getByRole("button")).toHaveTextContent(
      /^15 Nov 20262:30\spm\s\S+$/i,
    );
  });

  it("says nothing is picked instead of showing today", () => {
    render(<CustomDateTimePicker hideTime value="" onChange={vi.fn()} />);
    expect(screen.getByRole("button")).toHaveTextContent("Pick a date");
  });

  it("is named by its label and described by its value", () => {
    render(
      <>
        <Label htmlFor="dob">Date of birth</Label>
        <CustomDateTimePicker
          id="dob"
          hideTime
          value="2004-02-29"
          onChange={vi.fn()}
        />
      </>,
    );
    expect(
      screen.getByRole("button", { name: "Date of birth" }),
    ).toHaveAccessibleDescription("29 Feb 2004");
  });

  it("returns a value whose first ten characters are the picked day", () => {
    const onChange = vi.fn();
    render(
      <CustomDateTimePicker hideTime value="2026-11-15" onChange={onChange} />,
    );
    fireEvent.click(screen.getByRole("button"));
    fireEvent.click(screen.getByRole("button", { name: /November 20th/ }));
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].slice(0, 10)).toBe("2026-11-20");
  });

  it("clears a saved date when clearable", () => {
    const onChange = vi.fn();
    render(
      <CustomDateTimePicker
        hideTime
        clearable
        value="2026-11-15"
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("button"));
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onChange).toHaveBeenCalledWith("");
  });

  it("offers month and year dropdowns from fromYear up to maxDate", () => {
    render(
      <CustomDateTimePicker
        hideTime
        value="2004-02-29"
        fromYear={2000}
        maxDate={new Date(2026, 5, 1)}
        onChange={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button"));
    const years = screen.getByRole("combobox", { name: /year/i });
    expect(years).toHaveValue("2004");
    expect(years).toHaveTextContent("2000");
    expect(years).toHaveTextContent("2026");
    expect(years).not.toHaveTextContent("2027");
  });
});
