"use client";

import { Copy, Eye } from "lucide-react";
import { useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import { RowActionButton } from "@/components/dashboard/table/row-action-button";
import Table, { type Data } from "@/components/dashboard/table/Table";
import TableTop from "@/components/dashboard/table/TableTop";
import THead from "@/components/dashboard/table/Thead";
import { FilterSelect } from "@/components/ui/filter-select";
import { RANK_SORT } from "../hooks/use-list-state";
import type {
  RegionCollege,
  RegionList,
  RegionStudent,
} from "../types/region.types";
import { CollegeSheet, copyNumber } from "./college-sheet";
import { KarmaBadge } from "./karma-badge";
import { LevelBadge } from "./level-badge";
import { PersonCell } from "./person-cell";

const STUDENT_COLUMNS = [
  { column: "rank", Label: "Rank", isSortable: false, width: "w-20" },
  { column: "full_name", Label: "Student", isSortable: true },
  { column: "karma", Label: "Karma", isSortable: true },
  { column: "level", Label: "Level", isSortable: true },
];

// The fields the API can sort by.
const STUDENT_SORTS = [
  { label: "Name", value: "full_name" },
  { label: "muid", value: "muid" },
  { label: "Lowest karma", value: "karma" },
  { label: "Level", value: "level" },
];

/** Equal karma comes back in any order, so each page is put in rank order. */
function byRank(a: RegionStudent, b: RegionStudent) {
  return (a.rank ?? Infinity) - (b.rank ?? Infinity) || 0;
}

const COLLEGE_COLUMNS = [
  { column: "title", Label: "College", isSortable: true },
  { column: "code", Label: "Campus Code", isSortable: true },
  { column: "level", Label: "Level", isSortable: false },
  { column: "lead", Label: "Campus Lead", isSortable: false },
];
const NUMBER_COLUMN = {
  column: "lead_number",
  Label: "Lead Number",
  isSortable: false,
};

const COLLEGE_SORTS = [
  { label: "College", value: "title" },
  { label: "Campus Code", value: "code" },
];

function ListPagination<T>({ list }: { list: RegionList<T> }) {
  const { query, state } = list;
  return (
    <Pagination
      currentPage={state.page}
      totalPages={query.data?.pagination?.totalPages ?? 0}
      onPageChange={state.setPage}
      onPerPageChange={state.setPerPage}
      perPage={state.perPage}
      totalCount={query.data?.pagination?.count ?? 0}
    />
  );
}

function SortSelect<T>({
  list,
  options,
  defaultLabel,
}: {
  list: RegionList<T>;
  options: { label: string; value: string }[];
  defaultLabel: string;
}) {
  const { sort, setSort } = list.state;
  return (
    <FilterSelect
      label="Sort by"
      value={sort === RANK_SORT ? "" : sort.replace(/^-/, "")}
      onChange={setSort}
      options={options}
      allLabel={defaultLabel}
    />
  );
}

export function StudentsTable({ list }: { list: RegionList<RegionStudent> }) {
  const { query, state } = list;
  const students = [...(query.data?.data ?? [])];
  if (state.sort === RANK_SORT) students.sort(byRank);
  // Students come without an ID, and the muid is unique.
  const rows = students.map((student) => ({ ...student, id: student.muid }));

  return (
    <>
      <TableTop
        onSearchText={state.setSearch}
        searchPlaceholder="Search students"
        filters={
          <SortSelect list={list} options={STUDENT_SORTS} defaultLabel="Rank" />
        }
      />
      <Table
        rows={rows as Data[]}
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => query.refetch()}
        emptyMessage={
          state.search
            ? "No students match your search."
            : "No students to show."
        }
        page={state.page}
        perPage={state.perPage}
        columnOrder={STUDENT_COLUMNS}
        slNoCellClassName="hidden"
        customCellRender={(column, row) => {
          const student = row as unknown as RegionStudent;
          switch (column) {
            case "rank":
              return (
                <span className="font-semibold tabular-nums">
                  {student.rank ?? "-"}
                </span>
              );
            case "full_name":
              return (
                <PersonCell name={student.full_name} muid={student.muid} />
              );
            case "karma":
              return student.karma == null ? null : (
                <KarmaBadge karma={student.karma} />
              );
            case "level":
              return student.level ? (
                <LevelBadge
                  level={student.level.replace(/^(?:lvl)?(\d+)$/i, "Level $1")}
                />
              ) : null;
            default:
              return null;
          }
        }}
      >
        <THead
          columnOrder={STUDENT_COLUMNS}
          onIconClick={state.toggleSort}
          action={false}
          slNoClassName="hidden"
          sort={state.sort}
        />
        <ListPagination list={list} />
        <Blank />
      </Table>
    </>
  );
}

export function CollegesTable({ list }: { list: RegionList<RegionCollege> }) {
  const { query, state } = list;
  const [viewing, setViewing] = useState<RegionCollege | null>(null);
  const colleges = query.data?.data ?? [];
  // The API may leave numbers out, and an empty column helps nobody.
  const columns = colleges.some((college) => college.lead_number)
    ? [...COLLEGE_COLUMNS, NUMBER_COLUMN]
    : COLLEGE_COLUMNS;

  return (
    <>
      <TableTop
        onSearchText={state.setSearch}
        searchPlaceholder="Search colleges"
        filters={
          <SortSelect
            list={list}
            options={COLLEGE_SORTS}
            defaultLabel="Default order"
          />
        }
      />
      <Table
        rows={colleges as unknown as Data[]}
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => query.refetch()}
        emptyMessage={
          state.search
            ? "No colleges match your search."
            : "No colleges to show."
        }
        page={state.page}
        perPage={state.perPage}
        columnOrder={columns}
        id={["id"]}
        slNoCellClassName="hidden"
        customActionRender={(row) => {
          const college = row as unknown as RegionCollege;
          const number = college.lead_number;
          return (
            <>
              {number && (
                <RowActionButton
                  icon={Copy}
                  label={`Copy the lead's number for ${college.title}`}
                  onClick={() => copyNumber(number)}
                />
              )}
              <RowActionButton
                icon={Eye}
                label={`View ${college.title}`}
                onClick={() => setViewing(college)}
              />
            </>
          );
        }}
        customCellRender={(column, row) => {
          const college = row as unknown as RegionCollege;
          if (column === "title") {
            return (
              <span className="font-semibold text-foreground wrap-anywhere">
                {college.title}
              </span>
            );
          }
          if (column === "level" && college.level != null) {
            return <LevelBadge level={`Level ${college.level}`} />;
          }
          return null;
        }}
      >
        <THead
          columnOrder={columns}
          onIconClick={state.toggleSort}
          action
          slNoClassName="hidden"
          sort={state.sort}
        />
        <ListPagination list={list} />
        <Blank />
      </Table>
      <CollegeSheet college={viewing} onClose={() => setViewing(null)} />
    </>
  );
}
