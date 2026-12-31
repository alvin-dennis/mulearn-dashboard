"use client";

import { useMemo, useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import Table from "@/components/dashboard/table/Table";
import TableTop from "@/components/dashboard/table/TableTop";
import THead from "@/components/dashboard/table/Thead";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCollegeLevelsList } from "@/features/college-levels/hooks";

export default function CollegeLevelsPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("");

  const { data, isLoading, error, refetch } = useCollegeLevelsList({
    pageIndex: currentPage,
    perPage,
    search,
    sortBy: sort,
  });

  /* =====================================================
     Column Definition (single source of truth)
  ===================================================== */

  const columns = [
    { column: "org", Label: "College", isSortable: true },
    { column: "level", Label: "Level", isSortable: true },
    { column: "member_count", Label: "No of Members", isSortable: true },
    {
      column: "no_of_members_increased",
      Label: "Member Gain",
      isSortable: true,
    },
    { column: "lc_count", Label: "Number of LCs", isSortable: true },
    { column: "no_of_lc_increased", Label: "LC Gain", isSortable: true },
    { column: "total_karma_gained", Label: "Total Karma", isSortable: true },
    { column: "total_karma_increased", Label: "Karma Gain", isSortable: true },
    { column: "no_of_alumni", Label: "Number of Alumni", isSortable: false },
  ];

  /* =====================================================
     Transform API response safely
  ===================================================== */

  const rows = useMemo(() => {
    if (!data?.data) return [];

    return data.data.map((item) => {
      const karma =
        typeof item.total_karma === "number" || !item.total_karma
          ? null
          : item.total_karma;

      return {
        id: item.id,
        org: item.org,
        level: item.level,
        member_count: item.number_of_members.member_count,
        no_of_members_increased: item.number_of_members.no_of_members_increased,
        lc_count: item.no_of_lc.lc_count,
        no_of_lc_increased: item.no_of_lc.no_of_lc_increased,
        total_karma_gained: karma ? karma.total_karma_gained : "-",
        total_karma_increased: karma
          ? `${karma.total_karma_increased} (${Math.round(
              karma.increased_percentage,
            )}%)`
          : "-",
        no_of_alumni: item.no_of_alumni,
      };
    });
  }, [data]);

  const totalPages = data?.pagination?.totalPages ?? 0;
  const totalCount = data?.pagination?.count ?? 0;

  const handleSortChange = (column: string) => {
    setCurrentPage(1);
    setSort((prev) => (prev === column ? `-${column}` : column));
  };

  return (
    <Card className="border-0 bg-transparent shadow-none rounded-none">
      <CardHeader>
        <CardTitle asChild className="text-2xl font-bold">
          <h1>College levels</h1>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        <TableTop
          onSearchText={(val) => {
            setCurrentPage(1);
            setSearch(val);
          }}
          searchPlaceholder="Search colleges"
        />

        <Table
          rows={rows}
          isLoading={isLoading}
          error={error}
          onRetry={() => refetch()}
          emptyMessage={
            search ? "No colleges match your search." : "No colleges to show."
          }
          page={currentPage}
          perPage={perPage}
          columnOrder={columns}
        >
          <THead
            columnOrder={columns}
            onIconClick={handleSortChange}
            action={false}
            sort={sort}
          />

          {!isLoading && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              onPerPageChange={(val) => {
                setCurrentPage(1);
                setPerPage(val);
              }}
              perPage={perPage}
              totalCount={totalCount}
            />
          )}

          <Blank />
        </Table>
      </CardContent>
    </Card>
  );
}
