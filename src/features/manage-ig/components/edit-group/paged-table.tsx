"use client";

import { type ComponentProps, useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import Table, { type Data } from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";

type TableProps = ComponentProps<typeof Table>;

interface PagedTableProps
  extends Pick<
    TableProps,
    | "isLoading"
    | "error"
    | "onRetry"
    | "emptyMessage"
    | "customCellRender"
    | "customActionRender"
  > {
  rows: Data[];
  columns: { column: string; Label: string }[];
}

/** The shared table for a list that is already fully loaded. */
export function PagedTable({ rows, columns, ...tableProps }: PagedTableProps) {
  const [requestedPage, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const totalPages = Math.max(Math.ceil(rows.length / perPage), 1);
  const page = Math.min(requestedPage, totalPages);
  const visible = rows.slice((page - 1) * perPage, page * perPage);
  const columnOrder = columns.map((column) => ({
    ...column,
    isSortable: false,
  }));

  return (
    <Table
      {...tableProps}
      rows={visible}
      page={page}
      perPage={perPage}
      columnOrder={columnOrder}
      id={["id"]}
      slNoCellClassName="hidden"
    >
      <THead
        columnOrder={columnOrder}
        onIconClick={() => {}}
        action
        slNoClassName="hidden"
      />
      <div>
        {rows.length > perPage || perPage > 10 ? (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
            perPage={perPage}
            onPerPageChange={(size) => {
              setPerPage(size);
              setPage(1);
            }}
            totalCount={rows.length}
            currentPageCount={visible.length}
          />
        ) : null}
      </div>
      <Blank />
    </Table>
  );
}
