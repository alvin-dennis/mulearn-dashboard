"use client";

import { Eye } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import { RowActionButton } from "@/components/dashboard/table/row-action-button";
import Table, { type Data } from "@/components/dashboard/table/Table";
import TableTop from "@/components/dashboard/table/TableTop";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatShortDate } from "@/lib/datetime";
import { useUnverifiedOrgLinks, useUpdateOrgLinkVerification } from "../hooks";
import type { UnverifiedOrgLinkUser } from "../types";
import { PersonCell } from "@/features/shared";

const COLUMN_ORDER = [
  { column: "full_name", Label: "Person", isSortable: true },
  { column: "email", Label: "Contact", isSortable: true },
  { column: "org_title", Label: "Organization", isSortable: true },
  { column: "graduation_year", Label: "Graduation Year", isSortable: false },
  { column: "created_at", Label: "Requested Date", isSortable: true },
  { column: "verified", Label: "Status", isSortable: false },
];

export function UnverifiedOrgLinksTable() {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const [viewingUser, setViewingUser] = useState<UnverifiedOrgLinkUser | null>(
    null,
  );
  // Keeps the details on screen while the dialog closes.
  const lastViewedUser = useRef<UnverifiedOrgLinkUser | null>(null);
  if (viewingUser) lastViewedUser.current = viewingUser;
  const shown = viewingUser ?? lastViewedUser.current;

  const { data, isLoading, error, refetch } = useUnverifiedOrgLinks({
    page,
    perPage,
    search: search.trim() || undefined,
    sortBy,
    sortOrder,
  });

  const updateVerification = useUpdateOrgLinkVerification();

  const rows = data?.data;
  const pagination = data?.pagination;

  const tableRows: (Data & UnverifiedOrgLinkUser)[] = useMemo(() => {
    const list = (rows ?? []).map((row) => ({
      ...row,
      mobile: row.mobile || "-",
    }));

    if (!sortBy) return list;

    return [...list].sort((a, b) => {
      const valA = a[sortBy as keyof UnverifiedOrgLinkUser];
      const valB = b[sortBy as keyof UnverifiedOrgLinkUser];

      if (valA === valB) return 0;
      if (valA == null || valA === "-" || valA === "") return 1;
      if (valB == null || valB === "-" || valB === "") return -1;

      let comparison = 0;
      if (typeof valA === "number" && typeof valB === "number") {
        comparison = valA - valB;
      } else if (typeof valA === "boolean" && typeof valB === "boolean") {
        comparison = (valA ? 1 : 0) - (valB ? 1 : 0);
      } else if (sortBy === "created_at") {
        const timeA = new Date(String(valA)).getTime();
        const timeB = new Date(String(valB)).getTime();
        if (!Number.isNaN(timeA) && !Number.isNaN(timeB)) {
          comparison = timeA - timeB;
        } else {
          comparison = String(valA).localeCompare(String(valB));
        }
      } else {
        comparison = String(valA).localeCompare(String(valB), undefined, {
          numeric: true,
          sensitivity: "base",
        });
      }

      return sortOrder === "desc" ? -comparison : comparison;
    });
  }, [rows, sortBy, sortOrder]);

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
    setPage(1);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">Link Verification</h2>
          <p className="text-sm text-muted-foreground">
            People who say they belong to your campus
          </p>
        </div>
        {pagination && pagination.count > 0 && (
          <Badge variant="warning">
            {pagination.count.toLocaleString()} pending
          </Badge>
        )}
      </div>

      <TableTop
        onSearchText={(text) => {
          setSearch(text);
          setPage(1);
        }}
        searchPlaceholder="Search by name, muid, email or college"
      />

      <Table
        rows={tableRows}
        isLoading={isLoading}
        error={error}
        onRetry={() => refetch()}
        emptyMessage={
          search
            ? "No requests match your search."
            : "No one is waiting to be verified."
        }
        page={page}
        perPage={perPage}
        columnOrder={COLUMN_ORDER}
        id={["id"]}
        customActionRender={(row) => {
          const item = row as unknown as UnverifiedOrgLinkUser;
          return (
            <RowActionButton
              icon={Eye}
              label={`Review ${item.full_name}`}
              onClick={() => setViewingUser(item)}
            />
          );
        }}
        customCellRender={(column, row) => {
          const item = row as unknown as UnverifiedOrgLinkUser;
          switch (column) {
            case "full_name":
              return <PersonCell name={item.full_name} muid={item.muid} />;
            case "email":
              return (
                <span className="block wrap-anywhere">
                  {item.email}
                  <span className="block text-xs text-muted-foreground">
                    {item.mobile}
                  </span>
                </span>
              );
            case "org_title":
              return (
                <span className="block wrap-anywhere">
                  {item.org_title}
                  {item.org_type && (
                    <span className="block text-xs text-muted-foreground">
                      {item.org_type}
                    </span>
                  )}
                </span>
              );
            case "graduation_year":
              return (
                <span className="inline-flex items-center gap-2">
                  {item.graduation_year || "-"}
                  <Badge variant={item.is_alumni ? "secondary" : "outline"}>
                    {item.is_alumni ? "Alumni" : "Student"}
                  </Badge>
                </span>
              );
            case "created_at":
              return <span>{formatShortDate(item.created_at)}</span>;
            case "verified":
              return <Badge variant="warning">Pending</Badge>;
            default:
              return null;
          }
        }}
      >
        <THead
          columnOrder={COLUMN_ORDER}
          onIconClick={handleSort}
          action={true}
          sort={sortOrder === "desc" ? `-${sortBy}` : sortBy}
        />

        <div>
          {!isLoading && pagination && (
            <Pagination
              currentPage={page}
              totalPages={pagination.totalPages}
              onPageChange={setPage}
              onPerPageChange={(n) => {
                setPerPage(n);
                setPage(1);
              }}
              perPageOptions={[10, 25, 50, 100]}
              perPage={perPage}
              totalCount={pagination.count}
            />
          )}
        </div>

        <Blank />
      </Table>

      <Dialog
        open={viewingUser !== null}
        onOpenChange={(open) => {
          if (!open) setViewingUser(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Verify {shown?.full_name}?</DialogTitle>
            <DialogDescription>
              Check that they belong to your campus. They become a verified
              member right away.
            </DialogDescription>
          </DialogHeader>

          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            {[
              { label: "muid", value: shown?.muid },
              { label: "Email", value: shown?.email },
              { label: "Mobile", value: shown?.mobile },
              { label: "Organization", value: shown?.org_title },
              { label: "Type", value: shown?.org_type },
              { label: "Graduation Year", value: shown?.graduation_year },
              {
                label: "Status",
                value: shown?.is_alumni ? "Alumni" : "Active student",
              },
              {
                label: "Requested on",
                value: formatShortDate(shown?.created_at),
              },
            ].map(({ label, value }) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="font-semibold text-foreground wrap-anywhere">
                  {value || "-"}
                </dd>
              </div>
            ))}
          </dl>

          <DialogFooter>
            <Button variant="outline" onClick={() => setViewingUser(null)}>
              Cancel
            </Button>
            <Button
              disabled={updateVerification.isPending}
              onClick={() => {
                if (!viewingUser) return;
                setViewingUser(null);
                updateVerification.mutate({
                  linkId: viewingUser.id,
                  verified: true,
                });
              }}
            >
              {updateVerification.isPending ? "Verifying…" : "Verify member"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
