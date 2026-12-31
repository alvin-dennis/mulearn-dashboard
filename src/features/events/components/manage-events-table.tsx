"use client";

import { Eye, Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactElement } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import { RowActionButton } from "@/components/dashboard/table/row-action-button";
import Table, { type Data } from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { formatShortDate } from "@/lib/datetime";
import { formatTypeLabel, getOrganizerName } from "../lib/event-display";
import type { EventListItem } from "../types";
import { EventStatusBadge } from "./event-status-badge";

const COLUMNS = [
  { column: "title", Label: "Event", isSortable: false },
  { column: "date", Label: "Date", isSortable: false },
  { column: "type", Label: "Type", isSortable: false },
  { column: "status", Label: "Status", isSortable: false },
  { column: "interested", Label: "Interested", isSortable: false },
];

function EventCell({
  event,
  column,
}: {
  event: EventListItem;
  column: string;
}) {
  switch (column) {
    case "title":
      return (
        <div className="min-w-0">
          <p className="font-semibold text-foreground wrap-anywhere">
            {event.title}
          </p>
          <p className="text-xs text-muted-foreground wrap-anywhere">
            By {getOrganizerName(event.organizer)}
          </p>
        </div>
      );
    case "date":
      return <span>{formatShortDate(event.start_datetime)}</span>;
    case "type": {
      const type = event.category_name || event.event_type;
      return <span>{type ? formatTypeLabel(type) : "-"}</span>;
    }
    case "status":
      return <EventStatusBadge status={event.status} />;
    default:
      return <span>{event.interest_count.toLocaleString()}</span>;
  }
}

interface ManageEventsTableProps {
  events: EventListItem[];
  page: number;
  perPage: number;
  pagination: ReactElement;
}

/** The same events as the posters, one per row. */
export function ManageEventsTable({
  events,
  page,
  perPage,
  pagination,
}: ManageEventsTableProps) {
  const router = useRouter();

  return (
    <Table
      rows={events.map(({ id, title }) => ({ id, title })) as Data[]}
      page={page}
      perPage={perPage}
      columnOrder={COLUMNS}
      slNoCellClassName="hidden"
      customCellRender={(column, row) => {
        const event = events.find((item) => item.id === row.id);
        return event ? <EventCell event={event} column={column} /> : null;
      }}
      customActionRender={(row) => (
        <>
          <RowActionButton
            icon={Eye}
            label={`Open ${row.title}`}
            onClick={() => router.push(`/dashboard/events/${row.id}`)}
          />
          <RowActionButton
            icon={Pencil}
            label={`Edit ${row.title}`}
            onClick={() => router.push(`/dashboard/manage-events/${row.id}`)}
          />
        </>
      )}
    >
      <THead
        columnOrder={COLUMNS}
        onIconClick={() => {}}
        action
        slNoClassName="hidden"
      />
      {pagination}
      <Blank />
    </Table>
  );
}
