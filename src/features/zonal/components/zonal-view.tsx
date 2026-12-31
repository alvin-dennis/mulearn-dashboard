"use client";

import {
  ChartCard,
  RANK_SORT,
  RegionDashboard,
  useListState,
} from "@/features/shared";
import {
  useCollegeCsvDownload,
  useCollegeDetails,
  useStudentCsvDownload,
  useStudentDetails,
  useStudentLevels,
  useTopDistricts,
  useZoneDetails,
} from "../hooks";
import type { CollegeListParams, StudentListParams } from "../types";

export function ZonalDashboardView() {
  const studentList = useListState(RANK_SORT);
  const collegeList = useListState();

  const details = useZoneDetails();
  const topDistricts = useTopDistricts();
  const levels = useStudentLevels();
  const students = useStudentDetails({
    pageIndex: studentList.page,
    perPage: studentList.perPage,
    search: studentList.search,
    sortBy: (studentList.sort || undefined) as StudentListParams["sortBy"],
  });
  const colleges = useCollegeDetails({
    pageIndex: collegeList.page,
    perPage: collegeList.perPage,
    search: collegeList.search,
    sortBy: (collegeList.sort || undefined) as CollegeListParams["sortBy"],
  });
  const studentsCsv = useStudentCsvDownload();
  const collegesCsv = useCollegeCsvDownload();
  const zone = details.data;

  return (
    <RegionDashboard
      kind="Zone"
      leadLabel="Zonal Lead"
      karmaLabel="Total Karma"
      details={{
        ...details,
        data: zone && {
          name: zone.zone,
          lead: zone.zonal_lead,
          rank: zone.rank,
          karma: zone.karma,
          totalMembers: zone.total_members,
          activeMembers: zone.active_members,
        },
      }}
      top={
        <ChartCard
          title="Top Districts"
          description="Highest karma-performing districts in the zone"
          items={
            topDistricts.data &&
            [...topDistricts.data]
              .sort((a, b) => a.rank - b.rank)
              .map(({ district, karma }) => ({
                key: district,
                label: district,
                value: karma ?? 0,
              }))
          }
          error={topDistricts.error}
          onRetry={() => topDistricts.refetch()}
          emptyTitle="No karma yet"
          emptyDescription="Districts show up here once they earn karma."
        />
      }
      levels={levels}
      students={{
        query: students,
        state: studentList,
        onExport: studentsCsv.download,
        isExporting: studentsCsv.isLoading,
      }}
      colleges={{
        query: colleges,
        state: collegeList,
        onExport: collegesCsv.download,
        isExporting: collegesCsv.isLoading,
      }}
      defaultTab="colleges"
    />
  );
}
