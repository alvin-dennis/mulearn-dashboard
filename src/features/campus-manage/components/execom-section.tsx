"use client";

import { Plus, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { endpoints } from "@/api/endpoints";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import { RowActionButton } from "@/components/dashboard/table/row-action-button";
import Table, { type Data } from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MuidSearchInput } from "@/components/ui/muid-search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useAddExecomMember,
  useCreateExecomRole,
  useExecomMembers,
  useExecomRoles,
  useRemoveExecomMember,
} from "../hooks";
import { PAGE_SIZE } from "../lib/labels";
import type { ExecomMember } from "../types";
import { PersonCell } from "@/features/shared";

const COLUMNS = [
  { column: "name", Label: "Execom", isSortable: false },
  { column: "role", Label: "Role", isSortable: false },
];

const LEAD_NOT_HERE =
  "Campus Lead can't be assigned here. Use Transfer beside the current lead instead.";

interface RoleOption {
  label: string;
  value: string;
}

export function ExecomSection() {
  const { data: execom, isLoading, error, refetch } = useExecomMembers();
  const { data: execomRoles } = useExecomRoles();
  const addExecom = useAddExecomMember();
  const removeExecom = useRemoveExecomMember();
  const createRole = useCreateExecomRole();

  const [page, setPage] = useState(1);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [removing, setRemoving] = useState<ExecomMember | null>(null);
  const [selectedUser, setSelectedUser] = useState<{
    muid: string;
    name: string;
    profilePic: string | null;
  } | null>(null);
  const [selectedRole, setSelectedRole] = useState("Enabler");
  const [newRoleTitle, setNewRoleTitle] = useState("");
  const [pendingRole, setPendingRole] = useState<RoleOption | null>(null);
  const hasPickedFirstRole = useRef(false);

  const members = execom ?? [];

  // Every known role, plus one just created that the list doesn't have yet.
  const roles = useMemo(() => {
    const byValue = new Map<string, RoleOption>();
    for (const role of [...(execomRoles ?? []), pendingRole]) {
      const key = role?.value.toLowerCase();
      if (role && key && !byValue.has(key)) byValue.set(key, role);
    }
    return [...byValue.values()];
  }, [execomRoles, pendingRole]);

  const assignableRoles = useMemo(
    () => roles.filter((role) => role.value.toLowerCase() !== "campus lead"),
    [roles],
  );
  const pickedRole = assignableRoles.find(
    (role) => role.value.toLowerCase() === selectedRole.toLowerCase(),
  );

  useEffect(() => {
    if (hasPickedFirstRole.current || assignableRoles.length === 0) return;
    hasPickedFirstRole.current = true;
    if (!pickedRole) setSelectedRole(assignableRoles[0].value);
  }, [assignableRoles, pickedRole]);

  useEffect(() => {
    if (!pendingRole) return;
    const isSynced = execomRoles?.some(
      (role) => role.value.toLowerCase() === pendingRole.value.toLowerCase(),
    );
    if (isSynced) setPendingRole(null);
  }, [execomRoles, pendingRole]);

  const getRoleLabel = (title: string) =>
    roles.find((role) => role.value === title)?.label ??
    (title === "member" ? "Execom" : title);

  const handleAssign = () => {
    const muid = selectedUser?.muid.trim();
    if (!muid || !pickedRole) return;

    const current = members.find(
      (member) => member.muid.toLowerCase() === muid.toLowerCase(),
    );
    if (current) {
      toast.error(
        `${selectedUser?.name || "This user"} already has a role (${current.role}). Remove the current role before assigning a new one.`,
      );
      return;
    }

    addExecom.mutate(
      { muid, roleTitle: selectedRole },
      {
        onSuccess: () => {
          setSelectedUser(null);
          setSelectedRole(assignableRoles[0]?.value ?? "");
          setIsAssignOpen(false);
        },
      },
    );
  };

  const handleCreateRole = () => {
    const title = newRoleTitle.trim();
    if (!title) return;
    if (title.toLowerCase() === "campus lead") {
      toast.error(LEAD_NOT_HERE);
      return;
    }
    const exists = roles.some(
      (role) => role.value.toLowerCase() === title.toLowerCase(),
    );
    createRole.mutate(title, {
      onSuccess: (role) => {
        toast.success(
          exists ? "Role already exists" : "Role created successfully",
        );
        setPendingRole(role);
        setSelectedRole(role.value);
        setNewRoleTitle("");
        setIsCreateOpen(false);
      },
    });
  };

  const totalPages = Math.max(1, Math.ceil(members.length / PAGE_SIZE));
  // Removing the last person on a page would otherwise leave it empty.
  const currentPage = Math.min(page, totalPages);
  const rows = members.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <section className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Execom</h2>
          <p className="text-sm text-muted-foreground">
            Your campus leadership team
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setIsAssignOpen(true)}>Assign Role</Button>
          <Button variant="outline" onClick={() => setIsCreateOpen(true)}>
            <Plus /> Create Custom Role
          </Button>
        </div>
      </div>

      <Table
        rows={
          rows.map((member) => ({
            ...member,
            id: `${member.roleLinkId}-${member.muid}-${member.role}`,
          })) as unknown as Data[]
        }
        isLoading={isLoading}
        error={error}
        onRetry={() => refetch()}
        emptyMessage="No execom members appointed yet."
        page={currentPage}
        perPage={PAGE_SIZE}
        columnOrder={COLUMNS}
        id={["id"]}
        customActionRender={(row) => {
          const member = row as unknown as ExecomMember;
          return (
            <RowActionButton
              icon={Trash2}
              label={`Remove ${member.name}`}
              tone="destructive"
              disabled={removeExecom.isPending}
              onClick={() => setRemoving(member)}
            />
          );
        }}
        customCellRender={(column, row) => {
          const member = row as unknown as ExecomMember;
          return column === "name" ? (
            <PersonCell
              name={member.name}
              muid={member.muid}
              picture={member.profilePic}
            />
          ) : (
            <span>
              {getRoleLabel(member.role)}
              {member.igChapter && (
                <span className="block text-xs text-muted-foreground">
                  {member.igChapter}
                </span>
              )}
            </span>
          );
        }}
      >
        <THead columnOrder={COLUMNS} onIconClick={() => {}} action={true} />
        <div>
          {members.length > PAGE_SIZE && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
              perPage={PAGE_SIZE}
              totalCount={members.length}
            />
          )}
        </div>
        <Blank />
      </Table>

      <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Role</DialogTitle>
            <DialogDescription>
              Appoint a member to the campus executive committee.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <p className="text-sm font-medium">Member</p>
            <MuidSearchInput
              value={selectedUser ? [selectedUser.muid] : []}
              onChange={() => setSelectedUser(null)}
              onSelectUser={(user) =>
                setSelectedUser({
                  muid: user.muid,
                  name: user.full_name,
                  profilePic: user.profile_pic ?? null,
                })
              }
              keepOpen
              selectedUser={selectedUser}
              onClear={() => setSelectedUser(null)}
              placeholder="Search by name or muid"
              disabled={addExecom.isPending}
              searchOptions={{
                endpoint: endpoints.campusManage.execomSearch,
                queryParam: "q",
              }}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="execom-role">Role</Label>
            <Select
              value={pickedRole?.value ?? ""}
              onValueChange={setSelectedRole}
              disabled={addExecom.isPending}
            >
              <SelectTrigger id="execom-role" className="w-full">
                <SelectValue placeholder="Choose a role" />
              </SelectTrigger>
              <SelectContent>
                {assignableRoles.map((role) => (
                  <SelectItem key={role.value} value={role.value}>
                    {role.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAssignOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleAssign}
              disabled={addExecom.isPending || !selectedUser || !pickedRole}
            >
              {addExecom.isPending ? "Assigning…" : "Assign Role"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isCreateOpen}
        onOpenChange={(open) => {
          setIsCreateOpen(open);
          if (!open) setNewRoleTitle("");
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Custom Role</DialogTitle>
            <DialogDescription>
              Add a new execom role title. You can assign it right after.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="execom-new-role">Role title</Label>
            <Input
              id="execom-new-role"
              value={newRoleTitle}
              onChange={(e) => setNewRoleTitle(e.target.value)}
              placeholder="e.g. Community Lead"
              disabled={createRole.isPending}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreateRole();
              }}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsCreateOpen(false)}
              disabled={createRole.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateRole}
              disabled={createRole.isPending || !newRoleTitle.trim()}
            >
              {createRole.isPending ? "Creating…" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null);
        }}
        variant="destructive"
        title={`Remove ${removing?.name ?? "this member"} from the execom?`}
        description={`They will no longer be ${removing ? getRoleLabel(removing.role) : "in the execom"}. You can assign them again later.`}
        confirmLabel="Remove"
        isPending={removeExecom.isPending}
        onConfirm={() => {
          if (!removing) return;
          removeExecom.mutate(removing.roleLinkId, {
            onSettled: () => setRemoving(null),
          });
        }}
      />
    </section>
  );
}
