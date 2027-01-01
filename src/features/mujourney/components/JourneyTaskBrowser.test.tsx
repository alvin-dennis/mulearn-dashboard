import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { TaskListPublic } from "../schemas";
import { JourneyTaskBrowser } from "./JourneyTaskBrowser";

function task(id: string, level: string): TaskListPublic {
  return {
    id,
    title: `Task ${id}`,
    level,
    karma: 10,
    type: "regular",
    variable_karma: false,
    completed: false,
  };
}

const levelButton = (name: RegExp) => screen.getByRole("button", { name });

function renderBrowser() {
  render(
    <JourneyTaskBrowser
      showLevelMap
      userLevel={1}
      tasks={[task("one", "lvl1"), task("two", "lvl2")]}
    />,
  );
}

describe("JourneyTaskBrowser levels", () => {
  it("clears the level picked on load when it is clicked", () => {
    renderBrowser();
    expect(levelButton(/^Level 1/)).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByText("Task two")).toBeNull();

    fireEvent.click(levelButton(/^Level 1/));

    expect(levelButton(/^Level 1/)).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByLabelText("Remove filter: Level 1")).toBeNull();
    expect(screen.getByText("Task one")).toBeInTheDocument();
    expect(screen.getByText("Task two")).toBeInTheDocument();
  });

  it("switches to another level, then clears it on the second click", () => {
    renderBrowser();

    fireEvent.click(levelButton(/^Level 2/));
    expect(levelButton(/^Level 2/)).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByText("Task one")).toBeNull();

    fireEvent.click(levelButton(/^Level 2/));
    expect(levelButton(/^Level 2/)).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("Task one")).toBeInTheDocument();
  });
});
