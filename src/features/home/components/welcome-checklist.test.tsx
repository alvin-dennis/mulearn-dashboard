import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WelcomeChecklist } from "./welcome-checklist";

const base = { name: "Asha", hasInterestGroup: false, hasDiscord: false };

describe("WelcomeChecklist", () => {
  it("points at the first unfinished step", () => {
    const { rerender } = render(
      <WelcomeChecklist {...base} onHide={vi.fn()} />,
    );
    expect(
      screen.getByRole("link", { name: "Choose a group" }),
    ).toHaveAttribute("href", "/dashboard/profile");

    rerender(<WelcomeChecklist {...base} hasInterestGroup onHide={vi.fn()} />);
    expect(
      screen.getByRole("link", { name: "Connect Discord" }),
    ).toHaveAttribute("href", "/dashboard/connect-discord");
    expect(screen.getAllByText("Done")).toHaveLength(2);
  });

  it("can be hidden", () => {
    const onHide = vi.fn();
    render(<WelcomeChecklist {...base} onHide={onHide} />);
    fireEvent.click(screen.getByRole("button", { name: "Hide for now" }));
    expect(onHide).toHaveBeenCalledOnce();
  });
});
