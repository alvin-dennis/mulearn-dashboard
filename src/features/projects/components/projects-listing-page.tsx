"use client";

import { Plus, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import Pagination from "@/components/dashboard/table/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { QueryErrorState } from "@/components/ui/query-error-state";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { useUserProfile } from "@/features/profile";
import { useDebounce } from "@/hooks/use-debounce";
import { useCreateProject, usePublicProjects } from "../hooks";
import type { ProjectFormValues } from "../schemas";
import { ProjectCard } from "./project-card";
import { ProjectDetailModal } from "./project-detail-modal";
import { ProjectWizard } from "./project-wizard";

const SORT_OPTIONS = [
  { value: "-created_at", label: "Recent" },
  { value: "created_at", label: "Oldest" },
  { value: "-upvotes", label: "Most voted" },
  { value: "upvotes", label: "Least voted" },
];
const DEFAULT_SORT = "-created_at";

const GRID_CLASS =
  "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

export function ProjectsListingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(() => searchParams.get("q") ?? "");
  const [page, setPage] = useState(() => {
    const p = Number(searchParams.get("page"));
    return p > 0 ? p : 1;
  });
  const [sortBy, setSortBy] = useState(() => {
    const s = searchParams.get("sort");
    return SORT_OPTIONS.some((o) => o.value === s)
      ? (s as string)
      : DEFAULT_SORT;
  });
  const [detailId, setDetailId] = useState<string | undefined>(
    () => searchParams.get("project") ?? undefined,
  );
  const [showWizard, setShowWizard] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const { data: profile } = useUserProfile();
  const currentUserId = profile?.id ?? null;
  const currentUserMuid = profile?.muid ?? "";

  const create = useCreateProject(currentUserMuid);

  const handleCreate = async (
    values: ProjectFormValues,
    files: { logo?: File; images?: File[] },
  ) => {
    const result = await create.mutateAsync({
      values,
      logo: files.logo,
      images: files.images,
    });
    toast.success("Project created");
    return result;
  };

  // Sync URL without polluting history
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("q", debouncedSearch);
    if (sortBy !== DEFAULT_SORT) params.set("sort", sortBy);
    if (page > 1) params.set("page", String(page));
    // Lets people share or reload an open project.
    if (detailId) params.set("project", detailId);
    const qs = params.toString() !== "" ? `?${params}` : "";
    router.replace(`/dashboard/projects${qs}`, { scroll: false });
  }, [debouncedSearch, sortBy, page, detailId, router]);

  const { data, isLoading, isError, error, refetch } = usePublicProjects(
    debouncedSearch,
    page,
    sortBy,
  );

  const projects = data?.projects ?? [];
  const pagination = data?.pagination;

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={
          <>
            What members are <span className="text-brand-blue">building</span>
          </>
        }
        description={
          pagination
            ? `${pagination.count.toLocaleString("en-IN")} ${pagination.count === 1 ? "project" : "projects"} by learners. Vote for the ones you'd use.`
            : "Projects by learners. Vote for the ones you'd use."
        }
        action={
          currentUserId && (
            <Button
              className="self-start sm:self-auto"
              onClick={() => setShowWizard(true)}
            >
              <Plus />
              Add project
            </Button>
          )
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search projects"
            placeholder="Search projects"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="h-10 rounded-full pl-9"
          />
        </div>
        <Select
          value={sortBy}
          onValueChange={(v) => {
            setSortBy(v);
            setPage(1);
          }}
        >
          <SelectTrigger
            aria-label="Sort projects"
            className="rounded-full px-4 data-[size=default]:h-10"
          >
            <span>
              Sort: <SelectValue />
            </span>
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className={GRID_CLASS}>
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: stable skeleton list
              key={i}
              className="overflow-hidden rounded-2xl border border-border bg-card"
            >
              <Skeleton className="aspect-video rounded-none" />
              <div className="space-y-3 p-4">
                <Skeleton className="h-5 w-3/4 rounded-full" />
                <Skeleton className="h-3 w-1/2 rounded-full" />
                <Skeleton className="h-4 w-full rounded-full" />
                <Skeleton className="h-4 w-2/3 rounded-full" />
                <Skeleton className="h-8 w-28 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <QueryErrorState
          title="Couldn't load projects"
          error={error}
          onRetry={() => refetch()}
        />
      ) : projects.length === 0 ? (
        <StateDisplay
          variant="no-results"
          title={debouncedSearch ? "No matching projects" : "No projects yet"}
          description={
            debouncedSearch
              ? `Nothing matches "${debouncedSearch}". Try a different word.`
              : "Published projects will show up here."
          }
          action={
            debouncedSearch ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSearch("")}
              >
                Clear search
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className={GRID_CLASS}>
          {projects.map((p) => (
            <ProjectCard
              key={p.id}
              project={p}
              canEdit={false}
              currentUserId={currentUserId}
              onOpen={() => setDetailId(p.id)}
              onEdit={() => {}}
              onDelete={() => {}}
            />
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={pagination.totalPages}
          perPage={12}
          totalCount={pagination.count}
          currentPageCount={projects.length}
          onPageChange={handlePageChange}
        />
      )}

      {detailId && (
        <ProjectDetailModal
          open
          onOpenChange={(o) => {
            if (!o) setDetailId(undefined);
          }}
          projectId={detailId}
          currentUserId={currentUserId}
          canEdit={false}
        />
      )}

      {currentUserMuid && (
        <ProjectWizard
          open={showWizard}
          onOpenChange={setShowWizard}
          ownerMuid={currentUserMuid}
          onSubmit={handleCreate}
        />
      )}
    </div>
  );
}
