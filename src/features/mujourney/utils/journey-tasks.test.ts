import { describe, expect, it } from "vitest";
import type { TaskListPublic } from "../schemas";
import {
  describeLevel,
  filterTasks,
  formatKarma,
  groupTasksByLevel,
  pickStartingLevel,
} from "./journey-tasks";

function task(overrides: Partial<TaskListPublic>): TaskListPublic {
  return {
    id: "1",
    title: "Say hello",
    karma: 10,
    type: "regular",
    variable_karma: false,
    completed: false,
    ...overrides,
  };
}

describe("describeLevel", () => {
  it("turns an API level name into a readable one", () => {
    expect(describeLevel("lvl3")).toMatchObject({
      order: 3,
      title: "Level 3",
      subName: "Intermediate",
    });
  });

  it("calls tasks without a level General", () => {
    expect(describeLevel(null)).toMatchObject({
      order: null,
      title: "General",
      subName: null,
    });
  });
});

describe("groupTasksByLevel", () => {
  it("keeps the API order and counts finished tasks", () => {
    const groups = groupTasksByLevel([
      task({ id: "a", level: "lvl2", completed: true }),
      task({ id: "b", level: "lvl1" }),
      task({ id: "c", level: "lvl2" }),
    ]);
    expect(groups.map((group) => group.key)).toEqual(["lvl2", "lvl1"]);
    expect(groups[0].tasks).toHaveLength(2);
    expect(groups[0].doneCount).toBe(1);
  });
});

describe("pickStartingLevel", () => {
  const groups = groupTasksByLevel([
    task({ level: "lvl1", completed: true }),
    task({ level: "lvl2" }),
    task({ level: "lvl3" }),
  ]);

  it("opens the learner's own level", () => {
    expect(pickStartingLevel(groups, 3)?.key).toBe("lvl3");
  });

  it("falls back to the first unfinished level", () => {
    expect(pickStartingLevel(groups)?.key).toBe("lvl2");
    expect(pickStartingLevel(groups, 7)?.key).toBe("lvl2");
  });

  it("returns nothing when there are no levels", () => {
    expect(pickStartingLevel([], 1)).toBeUndefined();
  });
});

describe("filterTasks", () => {
  const tasks = [
    task({ id: "a", title: "Build a page", hashtag: "#web", completed: true }),
    task({ id: "b", title: "Draw a comic", ig: "Comics", level: "lvl2" }),
  ];

  it("filters by status", () => {
    const ids = (status: "all" | "completed" | "incomplete") =>
      filterTasks(tasks, { status, search: "" }).map((item) => item.id);
    expect(ids("all")).toEqual(["a", "b"]);
    expect(ids("completed")).toEqual(["a"]);
    expect(ids("incomplete")).toEqual(["b"]);
  });

  it.each([
    ["#WEB", "a"],
    ["comics", "b"],
    ["level 2", "b"],
  ])("finds %j in the task's fields", (search, id) => {
    expect(
      filterTasks(tasks, { status: "all", search }).map((item) => item.id),
    ).toEqual([id]);
  });
});

describe("formatKarma", () => {
  it("marks variable karma with a plus", () => {
    expect(formatKarma(task({ karma: 50 }))).toBe("50");
    expect(formatKarma(task({ karma: 50, variable_karma: true }))).toBe("50+");
  });
});
