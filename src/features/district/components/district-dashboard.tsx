"use client";

import {
  ChartCard,
  RANK_SORT,
  RegionDashboard,
  useListState,
} from "@/features/shared";
import {
  useDistrictCollegeDetails,
  useDistrictDetails,
  useDistrictStudentDetails,
  useDistrictStudentLevel,
  useDistrictTopCampus,
  useDownloadDistrictCollegeDetailsCsv,
  useDownloadDistrictStudentDetailsCsv,
} from "../hooks";

export function DistrictDashboard() {
  const studentList = useListState(RANK_SORT);
  const collegeList = useListState();

  const details = useDistrictDetails();
  const topCampuses = useDistrictTopCampus();
  const levels = useDistrictStudentLevel();
  const students = useDistrictStudentDetails({
    pageIndex: studentList.page,
    perPage: studentList.perPage,
    search: studentList.search,
    sortBy: studentList.sort,
  });
  const colleges = useDistrictCollegeDetails({
    pageIndex: collegeList.page,
    perPage: collegeList.perPage,
    search: collegeList.search,
    sortBy: collegeList.sort,
  });
  const studentsCsv = useDownloadDistrictStudentDetailsCsv();
  const collegesCsv = useDownloadDistrictCollegeDetailsCsv();
  const district = details.data;

  return (
    <RegionDashboard
      kind="District"
      leadLabel="District Lead"
      karmaLabel="District Karma"
      details={{
        ...details,
        data: district && {
          name: district.district,
          lead: district.district_lead,
          rank: district.rank,
          karma: district.karma,
          totalMembers: district.total_members,
          activeMembers: district.active_members,
        },
      }}
      place={district && `Zone: ${district.zone}`}
      top={
        <ChartCard
          title="Top Campuses"
          description="Highest karma-performing campuses in the district"
          items={
            topCampuses.data &&
            [...topCampuses.data]
              .sort((a, b) => a.rank - b.rank)
              .map(({ campus_code, karma }) => ({
                key: campus_code,
                label: campus_code,
                value: karma,
              }))
          }
          error={topCampuses.error}
          onRetry={() => topCampuses.refetch()}
          emptyTitle="No karma yet"
          emptyDescription="Campuses show up here once they earn karma."
        />
      }
      levels={levels}
      students={{
        query: students,
        state: studentList,
        onExport: () => studentsCsv.mutate(),
        isExporting: studentsCsv.isPending,
      }}
      colleges={{
        query: colleges,
        state: collegeList,
        onExport: () => collegesCsv.mutate(),
        isExporting: collegesCsv.isPending,
      }}
      defaultTab="students"
    />
  );
}
