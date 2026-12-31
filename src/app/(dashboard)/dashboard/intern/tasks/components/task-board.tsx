import { Skeleton } from "@/components/ui/skeleton";
import {
  getTaskState,
  TaskKarmaChip,
  type TInternTask,
  type TTaskState,
} from "@/features/intern";
import { formatDue, formatLevel } from "../lib/task-format";
import { TaskProgressBadge } from "./task-progress-badge";

const COLUMNS: { title: string; states: TTaskState[] }[] = [
  { title: "Not started", states: ["NOT_STARTED", "ON_HOLD"] },
  { title: "In progress", states: ["IN_PROGRESS", "OVERDUE"] },
  {
    title: "Waiting for review",
    states: ["WAITING_FOR_LEAD", "RETURNED", "WAITING_FOR_APPRAISAL"],
  },
  { title: "Completed", states: ["APPRAISED", "VERIFIED"] },
];

const GRID = "grid items-start gap-3 md:grid-cols-2 xl:grid-cols-4";

export function TaskBoardSkeleton() {
  return (
    <div className={GRID}>
      {COLUMNS.map(({ title }) => (
        <div key={title} className="space-y-3 rounded-2xl bg-muted p-3">
          <Skeleton className="h-5 w-28 bg-card" />
          <Skeleton className="h-24 rounded-xl bg-card" />
          <Skeleton className="h-24 rounded-xl bg-card" />
        </div>
      ))}
    </div>
  );
}

/** The loaded tasks in four columns, by how far along they are. */
export function TaskBoard({
  tasks,
  showCounts,
  onOpen,
}: {
  tasks: TInternTask[];
  /** Only when every task is loaded, or the numbers would be too low. */
  showCounts: boolean;
  onOpen: (task: TInternTask) => void;
}) {
  return (
    <div className={GRID}>
      {COLUMNS.map(({ title, states }) => {
        const columnTasks = tasks.filter((task) =>
          states.includes(getTaskState(task)),
        );
        return (
          <section
            key={title}
            aria-label={title}
            className="min-w-0 space-y-3 rounded-2xl bg-muted p-3"
          >
            <div className="flex items-center justify-between gap-2 px-1">
              <h2 className="text-sm font-semibold text-foreground">{title}</h2>
              {showCounts && (
                <span className="text-sm font-semibold text-muted-foreground tabular-nums">
                  {columnTasks.length}
                </span>
              )}
            </div>
            {columnTasks.length === 0 ? (
              <p className="px-1 pb-1 text-sm text-muted-foreground">
                No tasks here
              </p>
            ) : (
              columnTasks.map((task) => (
                <TaskCard key={task.id} task={task} onOpen={onOpen} />
              ))
            )}
          </section>
        );
      })}
    </div>
  );
}

function TaskCard({
  task,
  onOpen,
}: {
  task: TInternTask;
  onOpen: (task: TInternTask) => void;
}) {
  const due = formatDue(task);
  return (
    // The title's button covers the card.
    <article className="relative space-y-2 rounded-xl border border-border bg-card p-3 transition-colors focus-within:border-brand-blue hover:border-brand-blue/50">
      <h3 className="text-sm font-semibold leading-snug text-foreground wrap-anywhere">
        <button
          type="button"
          onClick={() => onOpen(task)}
          className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
        >
          {task.title}
        </button>
      </h3>
      <p className="text-xs text-muted-foreground wrap-anywhere">
        {[task.category, formatLevel(task.complexity), due]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {task.hashtag && (
        <p className="truncate text-xs text-brand-blue">{task.hashtag}</p>
      )}
      <div className="flex flex-wrap gap-1.5">
        <TaskProgressBadge task={task} />
        {task.is_verified && <TaskKarmaChip task={task} />}
      </div>
    </article>
  );
}
