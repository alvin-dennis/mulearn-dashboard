"use client";

import {
  BarChart3,
  GraduationCap,
  MapPin,
  Star,
  Trophy,
  UserCheck,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AXIS_PROPS,
  BAR_RADIUS,
  ChartGradients,
  ChartTooltip,
  GRID_PROPS,
  MAX_BAR_SIZE,
  seriesGradient,
} from "@/components/charts/chart-theme";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import Table, { type Data } from "@/components/dashboard/table/Table";
import TableTop from "@/components/dashboard/table/TableTop";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/ui/stat-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useCollegeCsvDownload,
  useCollegeDetails,
  useStudentCsvDownload,
  useStudentDetails,
  useStudentLevels,
  useTopDistricts,
  useZoneDetails,
} from "../hooks";

const numberFormatter = new Intl.NumberFormat("en-IN");

// ─────────────────────────────────────────────────────────────────────────────
// Primitives
// ─────────────────────────────────────────────────────────────────────────────

function SectionHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="space-y-1">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="text-sm text-muted-foreground">{subtitle}</p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Dashboard
// ─────────────────────────────────────────────────────────────────────────────

export function ZonalDashboardView() {
  const [studentPage, setStudentPage] = useState(1);
  const [studentPerPage, setStudentPerPage] = useState(20);
  const [studentSearch, setStudentSearch] = useState("");
  const [studentSort, setStudentSort] = useState<
    "karma" | "full_name" | "muid" | "level" | undefined
  >(undefined);

  const [collegePage, setCollegePage] = useState(1);
  const [collegePerPage, setCollegePerPage] = useState(20);
  const [collegeSearch, setCollegeSearch] = useState("");
  const [collegeSort, setCollegeSort] = useState<"title" | "code" | undefined>(
    undefined,
  );

  const {
    data: details,
    isLoading: isDetailsLoading,
    error: detailsError,
    refetch: refetchDetails,
  } = useZoneDetails();
  const {
    data: topDistricts = [],
    isLoading: isTopDistrictsLoading,
    error: topDistrictsError,
    refetch: refetchTopDistricts,
  } = useTopDistricts();
  const {
    data: studentLevels = [],
    isLoading: isStudentLevelsLoading,
    error: studentLevelsError,
    refetch: refetchStudentLevels,
  } = useStudentLevels();

  const {
    data: studentDetails,
    isLoading: isStudentDetailsLoading,
    isFetching: isStudentDetailsFetching,
    error: studentDetailsError,
    refetch: refetchStudentDetails,
  } = useStudentDetails({
    pageIndex: studentPage,
    perPage: studentPerPage,
    search: studentSearch,
    sortBy: studentSort,
  });

  const {
    data: collegeDetails,
    isLoading: isCollegeDetailsLoading,
    isFetching: isCollegeDetailsFetching,
    error: collegeDetailsError,
    refetch: refetchCollegeDetails,
  } = useCollegeDetails({
    pageIndex: collegePage,
    perPage: collegePerPage,
    search: collegeSearch,
    sortBy: collegeSort || undefined,
  });

  const downloadStudentsCsv = useStudentCsvDownload();
  const downloadCollegesCsv = useCollegeCsvDownload();

  const studentRows: Data[] = useMemo(() => {
    if (!studentDetails?.data) return [];
    return studentDetails.data.map((item) => ({
      id: item.user_id,
      full_name: item.full_name,
      muid: item.muid,
      karma: item.karma,
      rank: item.rank,
      level: item.level,
    }));
  }, [studentDetails]);

  const collegeRows: Data[] = useMemo(() => {
    if (!collegeDetails?.data) return [];
    return collegeDetails.data.map(
      (item: {
        id: string;
        title: string;
        code: string;
        level: number | null;
        lead: string | null;
        lead_number: string | null;
      }) => ({
        id: item.id,
        title: item.title,
        code: item.code,
        level: item.level?.toString() ?? "-",
        lead: item.lead ?? "-",
        lead_number: item.lead_number ?? "-",
      }),
    );
  }, [collegeDetails]);

  const studentColumns = [
    { column: "full_name", Label: "Student", isSortable: true, width: "w-56" },
    { column: "muid", Label: "muid", isSortable: true, width: "w-48" },
    { column: "karma", Label: "Karma", isSortable: true, width: "w-24" },
    { column: "rank", Label: "Rank", isSortable: false, width: "w-24" },
    { column: "level", Label: "Level", isSortable: true, width: "w-36" },
  ];

  const collegeColumns = [
    { column: "title", Label: "College", isSortable: true, width: "w-64" },
    { column: "code", Label: "Campus Code", isSortable: true, width: "w-36" },
    { column: "level", Label: "Level", isSortable: true, width: "w-24" },
    { column: "lead", Label: "Campus Lead", isSortable: false, width: "w-44" },
    { column: "lead_number", Label: "Lead Number", isSortable: false },
  ];

  const studentTotalPages = studentDetails?.pagination?.totalPages ?? 0;
  const studentTotalCount = studentDetails?.pagination?.count ?? 0;

  const collegeTotalPages = collegeDetails?.pagination?.totalPages ?? 0;
  const collegeTotalCount = collegeDetails?.pagination?.count ?? 0;

  const sortedStudentLevels = useMemo(() => {
    // Group by level_order to deduplicate and sum students_count
    const grouped = studentLevels.reduce<Array<(typeof studentLevels)[number]>>(
      (acc, item) => {
        const existing = acc.find((x) => x.level_order === item.level_order);
        if (existing) {
          existing.students_count += item.students_count;
          return acc;
        }

        acc.push({ ...item });
        return acc;
      },
      [],
    );

    return grouped.sort(
      (a, b) => Number(a.level_order) - Number(b.level_order),
    );
  }, [studentLevels]);

  const handleStudentSort = (column: string) => {
    setStudentPage(1);
    setStudentSort(
      (prev) =>
        (prev === column ? `-${column}` : column) as
          | "karma"
          | "full_name"
          | "muid"
          | "level"
          | undefined,
    );
  };

  const handleCollegeSort = (column: string) => {
    setCollegePage(1);
    setCollegeSort(
      (prev) =>
        (prev === column ? `-${column}` : column) as
          | "title"
          | "code"
          | undefined,
    );
  };

  return (
    <div className="space-y-8">
      <PageHeader title="Zonal dashboard" />

      {/* Zone Overview */}
      <section className="space-y-4">
        <SectionHeader
          title="Overview"
          subtitle="How your zone is doing right now."
        />

        {isDetailsLoading ? (
          <div className="grid gap-4 md:grid-cols-4">
            {["one", "two", "three", "four"].map((key) => (
              <Skeleton key={key} className="h-28 w-full rounded-2xl" />
            ))}
          </div>
        ) : !details ? (
          <QueryErrorState
            title="We couldn't load your zone"
            error={detailsError}
            onRetry={() => refetchDetails()}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-4">
            <StatCard
              title="Zone"
              value={details?.zone ?? "-"}
              icon={<MapPin className="size-5" />}
              accent="chart-1"
              gradient
            />
            <StatCard
              title="Rank"
              value={details ? `#${details.rank}` : "-"}
              icon={<Trophy className="size-5" />}
              accent="chart-2"
              gradient
            />
            <StatCard
              title="Total Members"
              value={numberFormatter.format(details?.total_members ?? 0)}
              icon={<Users className="size-5" />}
              accent="chart-3"
              gradient
            />
            <StatCard
              title="Active This Month"
              value={numberFormatter.format(details?.active_members ?? 0)}
              icon={<UserCheck className="size-5" />}
              accent="chart-4"
              gradient
            />
          </div>
        )}

        {details && (
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="border-border/60">
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Zonal Lead
                  </p>
                  <p className="mt-1 text-lg font-semibold text-foreground">
                    {details?.zonal_lead ?? "Not Assigned"}
                  </p>
                </div>
                <div
                  className="rounded-xl p-2.5"
                  style={{
                    backgroundColor:
                      "color-mix(in srgb, var(--chart-1) 12%, var(--background))",
                    color: "var(--chart-1)",
                  }}
                >
                  <GraduationCap className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
            <Card className="border-border/60">
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Total Karma
                  </p>
                  <p className="mt-1 text-lg font-semibold text-foreground">
                    {numberFormatter.format(details?.karma ?? 0)}
                  </p>
                </div>
                <div
                  className="rounded-xl p-2.5"
                  style={{
                    backgroundColor:
                      "color-mix(in srgb, var(--chart-2) 12%, var(--background))",
                    color: "var(--chart-2)",
                  }}
                >
                  <Star className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
            <Card className="border-border/60">
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Active Members
                  </p>
                  <p className="mt-1 text-lg font-semibold text-foreground">
                    {numberFormatter.format(details?.active_members ?? 0)}
                  </p>
                </div>
                <div
                  className="rounded-xl p-2.5"
                  style={{
                    backgroundColor:
                      "color-mix(in srgb, var(--chart-3) 12%, var(--background))",
                    color: "var(--chart-3)",
                  }}
                >
                  <BarChart3 className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </section>

      {/* Charts */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold">
              Top Districts
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Highest karma-performing districts in the zone.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {isTopDistrictsLoading ? (
              <div className="space-y-3">
                {["a", "b", "c"].map((key) => (
                  <Skeleton key={key} className="h-44 w-full rounded-xl" />
                ))}
              </div>
            ) : topDistricts.length ? (
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topDistricts}
                    margin={{ top: 20, right: 0, left: 8, bottom: 0 }}
                  >
                    <ChartGradients />
                    <CartesianGrid {...GRID_PROPS} />
                    <XAxis dataKey="district" {...AXIS_PROPS} />
                    <YAxis
                      {...AXIS_PROPS}
                      width={76}
                      tickMargin={8}
                      tickFormatter={(value) => numberFormatter.format(value)}
                    />
                    <Tooltip
                      cursor={{ fill: "var(--color-muted)", opacity: 0.2 }}
                      content={<ChartTooltip />}
                    />
                    <Bar
                      dataKey="karma"
                      name="Karma"
                      fill={seriesGradient(0)}
                      radius={BAR_RADIUS}
                      maxBarSize={MAX_BAR_SIZE}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : topDistrictsError ? (
              <QueryErrorState
                title="We couldn't load the top districts"
                error={topDistrictsError}
                onRetry={() => refetchTopDistricts()}
              />
            ) : (
              <div className="rounded-2xl border border-dashed border-border/70 bg-muted/30 p-6 text-center text-sm text-muted-foreground">
                No district has earned karma yet.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold">
              Student Level Distribution
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              How many students are at each µLearn level.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {isStudentLevelsLoading ? (
              <div className="space-y-3">
                {["a", "b", "c", "d"].map((key) => (
                  <Skeleton key={key} className="h-10 w-full rounded-xl" />
                ))}
              </div>
            ) : sortedStudentLevels.length ? (
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={sortedStudentLevels}
                    margin={{ top: 20, right: 0, left: 8, bottom: 0 }}
                  >
                    <ChartGradients />
                    <CartesianGrid {...GRID_PROPS} />
                    <XAxis
                      dataKey="level_order"
                      {...AXIS_PROPS}
                      tickFormatter={(val) => `Level ${val}`}
                    />
                    <YAxis
                      {...AXIS_PROPS}
                      width={76}
                      tickMargin={8}
                      tickFormatter={(value) => numberFormatter.format(value)}
                    />
                    <Tooltip
                      cursor={{ fill: "var(--color-muted)", opacity: 0.2 }}
                      content={<ChartTooltip />}
                    />
                    <Bar
                      dataKey="students_count"
                      name="Students"
                      fill={seriesGradient(1)}
                      radius={BAR_RADIUS}
                      maxBarSize={MAX_BAR_SIZE}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : studentLevelsError ? (
              <QueryErrorState
                title="We couldn't load student levels"
                error={studentLevelsError}
                onRetry={() => refetchStudentLevels()}
              />
            ) : (
              <div className="rounded-2xl border border-dashed border-border/70 bg-muted/30 p-6 text-center text-sm text-muted-foreground">
                No students have a level yet.
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Data Tables */}
      <section>
        <SectionHeader
          title="Zone Lists"
          subtitle="Search and export students or colleges for your zone."
        />
        <Tabs defaultValue="students" className="mt-4">
          <TabsList className="bg-muted/50">
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="colleges">Colleges</TabsTrigger>
          </TabsList>

          <TabsContent value="students" className="mt-6 space-y-4">
            <TableTop
              onSearchText={(val) => {
                setStudentPage(1);
                setStudentSearch(val);
              }}
              searchPlaceholder="Search students"
              onCsvDownload={async () => {
                await downloadStudentsCsv.download();
              }}
              isCsvDownloading={downloadStudentsCsv.isLoading}
            />

            <Table
              rows={studentRows}
              isLoading={isStudentDetailsLoading || isStudentDetailsFetching}
              error={studentDetailsError}
              onRetry={() => refetchStudentDetails()}
              emptyMessage={
                studentSearch
                  ? "No students match your search."
                  : "No students to show."
              }
              page={studentPage}
              perPage={studentPerPage}
              columnOrder={studentColumns}
              customCellRender={(column, row) => {
                if (column === "level") {
                  return (
                    <Badge variant="outline" className="text-xs font-semibold">
                      {String(row.level ?? "-")}
                    </Badge>
                  );
                }
                return null;
              }}
            >
              <THead
                columnOrder={studentColumns}
                onIconClick={handleStudentSort}
                action={false}
                sort={studentSort}
              />

              {!isStudentDetailsLoading && (
                <Pagination
                  currentPage={studentPage}
                  totalPages={studentTotalPages}
                  onPageChange={setStudentPage}
                  onPerPageChange={(val) => {
                    setStudentPage(1);
                    setStudentPerPage(val);
                  }}
                  perPage={studentPerPage}
                  totalCount={studentTotalCount}
                />
              )}

              <Blank />
            </Table>
          </TabsContent>

          <TabsContent value="colleges" className="mt-6 space-y-4">
            <TableTop
              onSearchText={(val) => {
                setCollegePage(1);
                setCollegeSearch(val);
              }}
              searchPlaceholder="Search colleges"
              onCsvDownload={async () => {
                await downloadCollegesCsv.download();
              }}
              isCsvDownloading={downloadCollegesCsv.isLoading}
            />

            <Table
              rows={collegeRows}
              isLoading={isCollegeDetailsLoading || isCollegeDetailsFetching}
              error={collegeDetailsError}
              onRetry={() => refetchCollegeDetails()}
              emptyMessage={
                collegeSearch
                  ? "No colleges match your search."
                  : "No colleges to show."
              }
              page={collegePage}
              perPage={collegePerPage}
              columnOrder={collegeColumns}
              customCellRender={(column, row) => {
                if (column === "level") {
                  return (
                    <Badge variant="outline" className="text-xs font-semibold">
                      {String(row.level ?? "-")}
                    </Badge>
                  );
                }
                return null;
              }}
            >
              <THead
                columnOrder={collegeColumns}
                onIconClick={handleCollegeSort}
                action={false}
                sort={collegeSort}
              />

              {!isCollegeDetailsLoading && (
                <Pagination
                  currentPage={collegePage}
                  totalPages={collegeTotalPages}
                  onPageChange={setCollegePage}
                  onPerPageChange={(val) => {
                    setCollegePage(1);
                    setCollegePerPage(val);
                  }}
                  perPage={collegePerPage}
                  totalCount={collegeTotalCount}
                />
              )}

              <Blank />
            </Table>
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}
