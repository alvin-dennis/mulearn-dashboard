"use client";

import { useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import Table, { type Data } from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { KarmaBadge } from "@/features/shared";
import { formatEventDateTime } from "../hooks";
import type { LinkedTask } from "../types";

const COLUMNS = [
  { column: "title", Label: "Task", isSortable: false },
  { column: "hashtag", Label: "Hashtag", isSortable: false },
  { column: "karma", Label: "Karma", isSortable: false },
  { column: "active", Label: "Status", isSortable: false },
];

function TaskCell({ task, column }: { task: LinkedTask; column: string }) {
  switch (column) {
    case "title":
      return (
        <div className="min-w-0">
          <p className="font-semibold text-foreground wrap-anywhere">
            {task.title}
          </p>
          {task.ig?.name && (
            <p className="text-xs text-muted-foreground">{task.ig.name}</p>
          )}
        </div>
      );
    case "hashtag":
      return (
        <span className="wrap-anywhere">
          {task.hashtag ? `#${task.hashtag.replace(/^#/, "")}` : "-"}
        </span>
      );
    case "karma":
      return (
        <div className="space-y-1">
          <KarmaBadge karma={task.karma} />
          {task.bonus_time && task.active && (
            <p className="text-xs text-muted-foreground">
              +{task.bonus_karma} before {formatEventDateTime(task.bonus_time)}
            </p>
          )}
        </div>
      );
    default:
      return (
        <Badge variant={task.active ? "success" : "secondary"}>
          {task.active ? "Open" : "Closed"}
        </Badge>
      );
  }
}

export function EventTasksSection({ tasks }: { tasks: LinkedTask[] }) {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  if (!tasks || tasks.length === 0) return null;

  const visible = tasks.slice((page - 1) * perPage, page * perPage);

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold text-foreground">
        Earn Karma at This Event
      </h2>
      <Table
        rows={visible.map(({ id, title }) => ({ id, title })) as Data[]}
        page={page}
        perPage={perPage}
        columnOrder={COLUMNS}
        slNoCellClassName="hidden"
        customCellRender={(column, row) => {
          const task = visible.find((item) => item.id === row.id);
          return task ? <TaskCell task={task} column={column} /> : null;
        }}
      >
        <THead
          columnOrder={COLUMNS}
          onIconClick={() => {}}
          action={false}
          slNoClassName="hidden"
        />
        {tasks.length > 10 ? (
          <Pagination
            currentPage={page}
            totalPages={Math.ceil(tasks.length / perPage)}
            totalCount={tasks.length}
            perPage={perPage}
            onPageChange={setPage}
            onPerPageChange={(value) => {
              setPerPage(value);
              setPage(1);
            }}
          />
        ) : null}
        <Blank />
      </Table>
    </section>
  );
}
