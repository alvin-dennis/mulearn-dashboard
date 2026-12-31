"use client";

import { Eye, ShieldPlus } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import { RowActionButton } from "@/components/dashboard/table/row-action-button";
import { SearchBar } from "@/components/dashboard/table/SearchBar";
import Table, { type Data } from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FilterSelect } from "@/components/ui/filter-select";
import { Switch } from "@/components/ui/switch";
import { useAssignCampusMentor } from "@/features/campus";
import { KarmaBadge, LevelBadge, PersonCell } from "@/features/shared";
import {
  useCampusLeaderboard,
  useChangeStudentType,
  useIgChapters,
  useKarmaByCluster,
} from "../hooks";
import { formatClusterLabel, PAGE_SIZE } from "../lib/labels";
import type { CampusLeaderboardFilters, CampusLeaderboardItem } from "../types";
import { MemberSheet } from "./member-sheet";

const COLUMNS = [
  { column: "name", Label: "Student", isSortable: false },
  { column: "karma", Label: "Karma", isSortable: false },
  { column: "level", Label: "Level", isSortable: false },
  { column: "cluster", Label: "Department / Cluster", isSortable: false },
  { column: "alumni", Label: "Alumni Status", isSortable: false },
  { column: "graduationYear", Label: "Graduation Year", isSortable: false },
];

export const NO_MEMBER_FILTERS: CampusLeaderboardFilters = {
  page: 1,
  search: "",
  ig: "",
  category: "",
  alumni: "all",
};

interface MembersTabProps {
  orgId?: string;
  filters: CampusLeaderboardFilters;
  onFiltersChange: (filters: CampusLeaderboardFilters) => void;
}

export function MembersTab({
  orgId,
  filters,
  onFiltersChange,
}: MembersTabProps) {
  const { data, isLoading, error, refetch } = useCampusLeaderboard({
    ...filters,
    orgId,
  });
  const { data: chapters } = useIgChapters();
  const { data: clusters } = useKarmaByCluster(orgId);
  const changeStudentType = useChangeStudentType();
  const assignCampusMentor = useAssignCampusMentor();

  const [viewing, setViewing] = useState<CampusLeaderboardItem | null>(null);
  const [nominee, setNominee] = useState<CampusLeaderboardItem | null>(null);
  const [pendingStudent, setPendingStudent] =
    useState<CampusLeaderboardItem | null>(null);

  const members = data?.items ?? [];
  const total = data?.pagination.count || members.length;
  const isFiltered =
    Boolean(filters.search || filters.ig || filters.category) ||
    filters.alumni !== "all";

  const igOptions = useMemo(
    () =>
      (chapters ?? [])
        .map((chapter) => ({
          label: chapter.name,
          value: chapter.igId || chapter.id,
        }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [chapters],
  );
  const clusterOptions = useMemo(
    () =>
      (clusters ?? [])
        .map(({ cluster }) => ({
          label: formatClusterLabel(cluster),
          value: cluster,
        }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [clusters],
  );

  const changeFilter = (change: Partial<CampusLeaderboardFilters>) =>
    onFiltersChange({ ...filters, page: 1, ...change });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="w-full lg:max-w-xs">
          <SearchBar
            onSearch={(search) => changeFilter({ search })}
            value={filters.search}
            placeholder="Search students"
            size="md"
            showButton={false}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <FilterSelect
            label="Interest group"
            value={filters.ig}
            onChange={(ig) => changeFilter({ ig })}
            options={igOptions}
            allLabel="All interest groups"
          />
          <FilterSelect
            label="Cluster"
            value={filters.category}
            onChange={(category) => changeFilter({ category })}
            options={clusterOptions}
            allLabel="All clusters"
          />
          <FilterSelect
            label="Alumni status"
            value={filters.alumni === "all" ? "" : filters.alumni}
            onChange={(alumni) =>
              changeFilter({
                alumni: (alumni || "all") as CampusLeaderboardFilters["alumni"],
              })
            }
            options={[
              { label: "Students", value: "student" },
              { label: "Alumni", value: "alumni" },
            ]}
            allLabel="Students and alumni"
          />
          {isFiltered && (
            <Button
              variant="outline"
              onClick={() => onFiltersChange(NO_MEMBER_FILTERS)}
            >
              Clear filters
            </Button>
          )}
        </div>
      </div>

      <Table
        rows={members as unknown as Data[]}
        isLoading={isLoading}
        error={error}
        onRetry={() => refetch()}
        emptyMessage={
          isFiltered
            ? "No students match your search and filters."
            : "No students have joined this campus yet."
        }
        page={filters.page}
        perPage={PAGE_SIZE}
        columnOrder={COLUMNS}
        id={["id"]}
        customActionRender={(row) => {
          const student = row as unknown as CampusLeaderboardItem;
          return (
            <>
              <RowActionButton
                icon={Eye}
                label={`View ${student.name}`}
                onClick={() => setViewing(student)}
              />
              {!student.alumni && (
                <RowActionButton
                  icon={ShieldPlus}
                  label={`Nominate ${student.name} as Campus Mentor`}
                  onClick={() => setNominee(student)}
                />
              )}
            </>
          );
        }}
        customCellRender={(column, row) => {
          const student = row as unknown as CampusLeaderboardItem;
          switch (column) {
            case "name":
              return (
                <PersonCell
                  name={student.name}
                  muid={student.muid}
                  picture={student.profilePic}
                />
              );
            case "karma":
              return <KarmaBadge karma={student.karma} />;
            case "level":
              return <LevelBadge level={student.level} />;
            case "cluster":
              return (
                <span className="block wrap-anywhere">
                  {student.department &&
                    student.department !== student.cluster && (
                      <span className="block font-semibold text-foreground">
                        {student.department}
                      </span>
                    )}
                  <span className="block text-muted-foreground">
                    {student.cluster}
                  </span>
                </span>
              );
            case "alumni":
              return (
                <span className="inline-flex items-center gap-2">
                  <Switch
                    checked={student.alumni}
                    disabled={changeStudentType.isPending}
                    onCheckedChange={() => setPendingStudent(student)}
                    aria-label={`${student.name} is an alumni`}
                  />
                  {student.alumni ? "Alumni" : "Student"}
                </span>
              );
            default:
              return null;
          }
        }}
      >
        <THead columnOrder={COLUMNS} onIconClick={() => {}} action={true} />
        <div>
          <Pagination
            currentPage={filters.page}
            totalPages={Math.max(1, Math.ceil(total / PAGE_SIZE))}
            onPageChange={(page) => onFiltersChange({ ...filters, page })}
            perPage={PAGE_SIZE}
            totalCount={total}
          />
        </div>
        <Blank />
      </Table>

      <MemberSheet
        member={viewing}
        onClose={() => setViewing(null)}
        onNominate={(member) => {
          setViewing(null);
          setNominee(member);
        }}
      />

      <ConfirmDialog
        open={nominee !== null}
        onOpenChange={(open) => {
          if (!open) setNominee(null);
        }}
        variant="default"
        title={`Nominate ${nominee?.name ?? "this student"} as Campus Mentor?`}
        description="They must be a current (non-alumni) member of your campus. A platform admin gives the final approval."
        confirmLabel="Nominate"
        isPending={assignCampusMentor.isPending}
        onConfirm={() => {
          if (!nominee) return;
          assignCampusMentor.mutate(nominee.muid, {
            onSuccess: () => setNominee(null),
          });
        }}
      />

      <ConfirmDialog
        open={pendingStudent !== null}
        onOpenChange={(open) => {
          if (!open) setPendingStudent(null);
        }}
        title={
          pendingStudent?.alumni
            ? `Mark ${pendingStudent.name} as an active student?`
            : `Mark ${pendingStudent?.name ?? "this student"} as alumni?`
        }
        description={
          pendingStudent?.alumni
            ? "They will count as a current student of your campus again."
            : "They will no longer show in active student lists. You can change this back later."
        }
        confirmLabel={
          pendingStudent?.alumni ? "Mark as active" : "Mark as alumni"
        }
        isPending={changeStudentType.isPending}
        variant="warning"
        onConfirm={() => {
          if (!pendingStudent) return;
          changeStudentType.mutate(
            {
              memberId: pendingStudent.id,
              data: { is_alumni: !pendingStudent.alumni },
            },
            {
              onSuccess: () => {
                toast.success(
                  pendingStudent.alumni
                    ? "Marked as active student"
                    : "Marked as alumni",
                );
                setPendingStudent(null);
              },
              // The hook shows the error itself.
              onError: () => setPendingStudent(null),
            },
          );
        }}
      />
    </div>
  );
}
