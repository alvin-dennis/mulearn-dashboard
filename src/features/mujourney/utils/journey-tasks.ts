import type { TaskListPublic } from "../schemas";

export type TaskStatusFilter = "all" | "completed" | "incomplete";

export interface JourneyLevelGroup {
  /** Raw level name from the API, or "General" for tasks without a level. */
  key: string;
  /** Level number, or null when the name has none. */
  order: number | null;
  title: string;
  subName: string | null;
  tasks: TaskListPublic[];
  doneCount: number;
}

const GENERAL_LEVEL = "General";

const LEVEL_SUB_NAMES = [
  "Foundation",
  "Explorer",
  "Intermediate",
  "Advanced",
  "Professional",
  "Expert",
  "Master",
];

/** Turns an API level name such as "lvl6" into "Level 6" and "Expert". */
export function describeLevel(name: string | null | undefined) {
  const key = name || GENERAL_LEVEL;
  const match = key.match(/\d+/);
  const order = match ? Number(match[0]) : null;
  return {
    key,
    order,
    title: order !== null && /^lvl/i.test(key) ? `Level ${order}` : key,
    subName: order === null ? null : (LEVEL_SUB_NAMES[order - 1] ?? null),
  };
}

/** Groups tasks by level, keeping the API's order. */
export function groupTasksByLevel(
  tasks: TaskListPublic[],
): JourneyLevelGroup[] {
  const groups = new Map<string, JourneyLevelGroup>();
  for (const task of tasks) {
    const level = describeLevel(task.level);
    const group = groups.get(level.key) ?? {
      ...level,
      tasks: [],
      doneCount: 0,
    };
    group.tasks.push(task);
    if (task.completed) group.doneCount += 1;
    groups.set(level.key, group);
  }
  return [...groups.values()];
}

/** The level to open first: the learner's own, else the first unfinished one. */
export function pickStartingLevel(
  groups: JourneyLevelGroup[],
  userLevel?: number,
): JourneyLevelGroup | undefined {
  return (
    groups.find((group) => group.order !== null && group.order === userLevel) ??
    groups.find((group) => group.doneCount < group.tasks.length) ??
    groups[0]
  );
}

export function filterTasks(
  tasks: TaskListPublic[],
  { status, search }: { status: TaskStatusFilter; search: string },
): TaskListPublic[] {
  const query = search.trim().toLowerCase();
  return tasks.filter((task) => {
    if (status === "completed" && !task.completed) return false;
    if (status === "incomplete" && task.completed) return false;
    if (!query) return true;
    return [
      task.title,
      task.hashtag,
      task.type,
      task.ig,
      task.channel,
      task.level,
      describeLevel(task.level).title,
      task.event,
    ].some((value) => value?.toLowerCase().includes(query));
  });
}

export function formatKarma(task: TaskListPublic): string {
  return task.variable_karma ? `${task.karma}+` : String(task.karma);
}
