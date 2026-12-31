"use client";

import { Sparkles, Wrench } from "lucide-react";
import { type ReactNode, useCallback, useState } from "react";
import { NumberedPagination } from "@/components/dashboard/table/numbered-pagination";
import { SearchBar } from "@/components/dashboard/table/SearchBar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StateDisplay } from "@/components/ui/state-display";
import type { ChangeKind, ChangelogLink } from "@/lib/changelog";
import { ContributorAvatar } from "./contributor-avatar";

interface ChangeView {
  id: string;
  kind: ChangeKind;
  searchText: string;
  content: ReactNode;
}

export interface ReleaseView {
  version: string;
  contributors: ChangelogLink[];
  changes: ChangeView[];
  notes?: { searchText: string; content: ReactNode };
}

type KindFilter = "all" | ChangeKind;

const KIND_LABELS: Record<ChangeKind, string> = { new: "New", fix: "Fixes" };
const KINDS: ChangeKind[] = ["new", "fix"];

/** The release with only what matches, or nothing when none of it does. */
function filterRelease(
  release: ReleaseView,
  query: string,
  kind: KindFilter,
): ReleaseView | null {
  const matches = (text: string) => text.toLowerCase().includes(query);
  const versionMatches = `v${release.version}`.includes(query);
  const changes = release.changes.filter(
    (change) =>
      (kind === "all" || change.kind === kind) &&
      (versionMatches || matches(change.searchText)),
  );
  const notes =
    kind !== "fix" &&
    release.notes &&
    (versionMatches || matches(release.notes.searchText))
      ? release.notes
      : undefined;
  return changes.length > 0 || notes ? { ...release, changes, notes } : null;
}

function Release({
  release,
  isLatest,
}: {
  release: ReleaseView;
  isLatest: boolean;
}) {
  const kinds = KINDS.filter((kind) =>
    release.changes.some((change) => change.kind === kind),
  );
  const count = release.changes.length;
  const Icon = kinds.length === 1 && kinds[0] === "fix" ? Wrench : Sparkles;

  return (
    <AccordionItem
      value={release.version}
      className="group relative border-b-0 pl-11 sm:pl-12"
    >
      {/* The path the versions hang on. */}
      <span
        aria-hidden="true"
        className="absolute top-12 -bottom-2 left-4 w-0.5 -translate-x-1/2 bg-brand-blue/20 group-last:hidden"
      />
      <span className="absolute top-3 left-0 flex size-8 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <AccordionTrigger className="gap-3 rounded-xl px-2 hover:bg-muted/60 hover:no-underline">
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-display text-base font-bold text-foreground">
            v{release.version}
            <span className="font-semibold text-muted-foreground">
              {" · "}
              {kinds.map((kind) => KIND_LABELS[kind]).join(" and ") ||
                "Announcement"}
            </span>
          </span>
          {isLatest && <Badge variant="success">Latest</Badge>}
          <span className="flex items-center gap-3 sm:ml-auto">
            {release.contributors.length > 0 && (
              <span className="flex -space-x-2">
                {release.contributors.map((contributor) => (
                  <ContributorAvatar
                    key={contributor.href}
                    contributor={contributor}
                    className="size-7 border-2 border-card"
                  />
                ))}
                <span className="sr-only">
                  By{" "}
                  {release.contributors
                    .map((contributor) => contributor.label)
                    .join(", ")}
                </span>
              </span>
            )}
            <span className="text-sm text-muted-foreground">
              {count === 0
                ? "Release notes"
                : `${count} ${count === 1 ? "change" : "changes"}`}
            </span>
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent className="space-y-4 px-2">
        {release.notes?.content}
        {kinds.map((kind) => (
          <section key={kind}>
            {kinds.length > 1 && (
              <h4 className="mb-2 text-sm font-semibold text-foreground">
                {KIND_LABELS[kind]}
              </h4>
            )}
            <ul className="space-y-3">
              {release.changes
                .filter((change) => change.kind === kind)
                .map((change) => (
                  <li key={change.id}>{change.content}</li>
                ))}
            </ul>
          </section>
        ))}
      </AccordionContent>
    </AccordionItem>
  );
}

export function ChangelogView({ releases }: { releases: ReleaseView[] }) {
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState<KindFilter>("all");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  const handleKindChange = (value: string) => {
    setKind(value as KindFilter);
    setPage(1);
  };

  const query = search.trim().toLowerCase();
  const found = releases.flatMap(
    (release) => filterRelease(release, query, kind) ?? [],
  );
  const shown = found.slice((page - 1) * perPage, page * perPage);
  const latest = releases[0]?.version;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <SearchBar
          size="md"
          showButton={false}
          placeholder="Search changes"
          value={search}
          onSearch={handleSearch}
          className="basis-full sm:max-w-sm sm:basis-auto"
        />
        <Select value={kind} onValueChange={handleKindChange}>
          <SelectTrigger
            aria-label="Type"
            className="shrink-0 rounded-full px-4 data-[size=default]:h-10"
          >
            <span>
              Type: <SelectValue />
            </span>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="fix">Fixes</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {shown.length === 0 ? (
        <StateDisplay
          variant="no-results"
          title="No changes found"
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                handleSearch("");
                setKind("all");
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          <Card className="py-3">
            <CardContent className="px-3 sm:px-5">
              {/* A search opens what it found; otherwise only the newest is
                  open. The key starts over when the search changes. */}
              <Accordion
                key={`${kind}:${query}`}
                type="multiple"
                defaultValue={
                  query
                    ? found.map((release) => release.version)
                    : latest
                      ? [latest]
                      : []
                }
              >
                {shown.map((release) => (
                  <Release
                    key={release.version}
                    release={release}
                    isLatest={release.version === latest}
                  />
                ))}
              </Accordion>
            </CardContent>
          </Card>
          <NumberedPagination
            currentPage={page}
            totalCount={found.length}
            perPage={perPage}
            onPageChange={setPage}
            onPerPageChange={(size) => {
              setPerPage(size);
              setPage(1);
            }}
          />
        </>
      )}
    </div>
  );
}
