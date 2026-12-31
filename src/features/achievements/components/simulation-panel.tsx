"use client";
import { ChevronDown, ChevronUp, FlaskConical, Loader2 } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getApiResponseError } from "@/hooks/use-get-error";
import type { UserResult } from "@/hooks/use-search";
import { debugAchievement } from "../api";
import { useSimulation } from "../hooks/use-achievements";
import type { DebugResponseData, SimulationResult } from "../schemas";
import { UserPicker } from "./user-picker";

type SimStatus = "eligible" | "claimed" | "in-progress" | "locked";

function getSimStatus(result: SimulationResult): SimStatus {
  if (result.eligible) return "eligible";
  const reasonLower = result.reason?.toLowerCase() ?? "";
  if (reasonLower.includes("already claimed")) return "claimed";
  const pct = result.progress?.percentage ?? 0;
  if (result.progress && pct > 0) return "in-progress";
  return "locked";
}

const SIM_STATUS_CONFIG: Record<
  SimStatus,
  { label: string; badgeClass: string; barClass: string }
> = {
  eligible: {
    label: "Eligible",
    badgeClass: "bg-success/10 text-success border-success/20",
    barClass: "bg-brand-blue",
  },
  claimed: {
    label: "Claimed",
    badgeClass: "bg-brand-blue/10 text-brand-blue border-brand-blue/20",
    barClass: "bg-brand-blue",
  },
  "in-progress": {
    label: "In Progress",
    badgeClass: "bg-warning/10 text-warning border-warning/20",
    barClass: "bg-warning",
  },
  locked: {
    label: "Not Eligible",
    badgeClass: "",
    barClass: "bg-muted-foreground/30",
  },
};

function ProgressBar({ value, barClass }: { value: number; barClass: string }) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-muted/70">
      <div
        className={`h-full rounded-full transition-all duration-500 ease-out ${barClass}`}
        style={{ width: `${clamped}%` }}
        data-testid="progress-bar"
      />
    </div>
  );
}

function SimulationResultRow({
  result,
  muid,
}: {
  result: SimulationResult;
  muid: string;
}) {
  const [expanded, setExpanded] = React.useState(false);
  const [debugData, setDebugData] = React.useState<DebugResponseData | null>(
    null,
  );
  const [loadingDebug, setLoadingDebug] = React.useState(false);

  const handleDebug = async () => {
    if (!muid) return;
    if (expanded) {
      setExpanded(false);
      return;
    }
    if (debugData) {
      setExpanded(true);
      return;
    }

    setLoadingDebug(true);
    try {
      const data = await debugAchievement(muid, result.achievement_id);
      setDebugData(data);
      setExpanded(true);
    } catch (error) {
      toast.error(
        getApiResponseError(error, {
          fallback: "Failed to load debug info",
        }),
      );
    } finally {
      setLoadingDebug(false);
    }
  };

  const hasProgress = result.progress !== undefined && result.progress !== null;
  const pct = result.progress?.percentage ?? 0;
  const current = result.progress?.current;
  const required = result.progress?.required;

  const status = getSimStatus(result);
  const config = SIM_STATUS_CONFIG[status];

  return (
    <div
      className="group rounded-2xl border border-border/60 bg-card p-5 shadow-xs hover:shadow-md transition-all duration-300 space-y-3.5"
      data-testid={`sim-result-${result.achievement_id}`}
    >
      <div className="flex items-center justify-between gap-3 min-w-0">
        <span className="font-bold text-sm text-foreground truncate block flex-1">
          {result.achievement_name}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          {status === "locked" ? (
            <Badge
              variant="outline"
              className="text-muted-foreground font-medium"
            >
              {config.label}
            </Badge>
          ) : (
            <Badge className={`${config.badgeClass} font-medium`}>
              {config.label}
            </Badge>
          )}
          {hasProgress && current == null && (
            <span className="text-xs text-muted-foreground">{pct}%</span>
          )}
        </div>
      </div>
      {hasProgress && <ProgressBar value={pct} barClass={config.barClass} />}
      {hasProgress && current != null && required != null ? (
        current >= required ? (
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-muted-foreground">
              <span className="font-semibold text-foreground">{required}</span>
              {" / "}
              {required}
              <span className="ml-1.5 text-success font-medium">
                (Completed)
              </span>
            </span>
            <span className="text-muted-foreground shrink-0">
              Current:{" "}
              <span className="font-semibold text-foreground">
                {current.toLocaleString()}
              </span>
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              <span className="font-semibold text-foreground">
                {current.toLocaleString()}
              </span>
              {" / "}
              {required.toLocaleString()}
            </span>
          </div>
        )
      ) : (
        result.reason && (
          <p className="text-xs text-muted-foreground">{result.reason}</p>
        )
      )}

      {/* Debug Info Button */}
      {muid && (
        <div className="pt-1 flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleDebug}
            disabled={loadingDebug}
            className="h-7 text-xs text-brand-blue hover:bg-brand-blue/5 gap-1 px-2"
          >
            {loadingDebug ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : expanded ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
            Debug Info
          </Button>
        </div>
      )}

      {/* Expanded Debug Data Tables */}
      {expanded && debugData && (
        <div className="mt-4 pt-3 border-t space-y-4 text-xs">
          {/* IG Karma */}
          <div className="space-y-1.5">
            <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground">
              Interest Group Karma
            </h4>
            {debugData.user_data.ig_karma.length === 0 ? (
              <p className="text-muted-foreground italic pl-1">
                No IG karma logs found.
              </p>
            ) : (
              <div className="rounded-lg border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="h-7 bg-muted/40 hover:bg-muted/40">
                      <TableHead className="h-7 py-1">IG ID</TableHead>
                      <TableHead className="h-7 py-1 text-right">
                        Total Karma
                      </TableHead>
                      <TableHead className="h-7 py-1 text-right">
                        Task Count
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {debugData.user_data.ig_karma.map((ig, idx) => (
                      <TableRow
                        key={ig.ig_id || idx}
                        className="h-7 hover:bg-transparent"
                      >
                        <TableCell className="py-1 truncate max-w-[150px]">
                          {ig.ig_id}
                        </TableCell>
                        <TableCell className="py-1 text-right font-medium">
                          {ig.total_karma}
                        </TableCell>
                        <TableCell className="py-1 text-right text-muted-foreground">
                          {ig.task_count}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>

          {/* Streaks */}
          <div className="space-y-1.5">
            <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground">
              Daily Streaks
            </h4>
            {debugData.user_data.streaks.length === 0 ? (
              <p className="text-muted-foreground italic pl-1">
                No streak data found.
              </p>
            ) : (
              <div className="rounded-lg border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="h-7 bg-muted/40 hover:bg-muted/40">
                      <TableHead className="h-7 py-1">Streak Type</TableHead>
                      <TableHead className="h-7 py-1 text-right">
                        Current
                      </TableHead>
                      <TableHead className="h-7 py-1 text-right">
                        Longest
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {debugData.user_data.streaks.map((s, idx) => (
                      <TableRow
                        key={s.streak_type || idx}
                        className="h-7 hover:bg-transparent"
                      >
                        <TableCell className="font-medium py-1">
                          {s.streak_type}
                        </TableCell>
                        <TableCell className="py-1 text-right text-success font-semibold">
                          {s.current_streak}
                        </TableCell>
                        <TableCell className="py-1 text-right text-muted-foreground">
                          {s.longest_streak}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>

          {/* Skill Progress */}
          <div className="space-y-1.5">
            <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground">
              Skill Progress
            </h4>
            {debugData.user_data.skill_progress.length === 0 ? (
              <p className="text-muted-foreground italic pl-1">
                No skill progress logs found.
              </p>
            ) : (
              <div className="rounded-lg border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="h-7 bg-muted/40 hover:bg-muted/40">
                      <TableHead className="h-7 py-1">Skill ID</TableHead>
                      <TableHead className="h-7 py-1 text-right">
                        Completed Tasks
                      </TableHead>
                      <TableHead className="h-7 py-1 text-right">
                        Total Karma
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {debugData.user_data.skill_progress.map((sk, idx) => (
                      <TableRow
                        key={sk.skill_id || idx}
                        className="h-7 hover:bg-transparent"
                      >
                        <TableCell className="py-1 truncate max-w-[150px]">
                          {sk.skill_id}
                        </TableCell>
                        <TableCell className="py-1 text-right font-medium">
                          {sk.completed_task_count}
                        </TableCell>
                        <TableCell className="py-1 text-right text-muted-foreground">
                          {sk.total_karma}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function SimulationPanel() {
  const [selectedUser, setSelectedUser] = React.useState<UserResult | null>(
    null,
  );
  const activeMuid = selectedUser?.muid ?? "";

  const {
    data: results_sim = [],
    isLoading,
    isFetching,
    error,
    refetch,
  } = useSimulation(activeMuid);

  return (
    <div className="space-y-6" data-testid="simulation-panel">
      <PageHeader
        title="Simulate achievements"
        description="Pick someone to see which achievements they can get."
      />

      <div className="max-w-md">
        <UserPicker
          label="Person"
          user={selectedUser}
          onUserChange={setSelectedUser}
        />
      </div>

      {!activeMuid && (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center border border-dashed rounded-3xl bg-muted/10 space-y-3 mt-6">
          <FlaskConical className="size-12 text-muted-foreground/60" />
          <h2 className="text-lg font-semibold text-foreground">
            No one picked yet
          </h2>
          <p className="text-sm text-muted-foreground max-w-sm">
            The check runs as soon as you pick someone above.
          </p>
        </div>
      )}

      {activeMuid && (
        <>
          <Separator />
          <div className="space-y-3">
            {(isLoading || isFetching) && (
              <div className="space-y-2">
                {["s1", "s2", "s3"].map((key) => (
                  <Skeleton key={key} className="h-10 w-full" />
                ))}
              </div>
            )}
            {!isLoading && !isFetching && error && (
              <QueryErrorState
                title="We couldn't run the simulation"
                error={error}
                onRetry={() => refetch()}
              />
            )}
            {!isLoading &&
              !isFetching &&
              !error &&
              (!Array.isArray(results_sim) || results_sim.length === 0) && (
                <p className="text-sm text-muted-foreground">
                  There are no achievements to check for this person.
                </p>
              )}
            {!isLoading &&
              !isFetching &&
              !error &&
              Array.isArray(results_sim) &&
              results_sim.map((result) => (
                <SimulationResultRow
                  key={result?.achievement_id ?? Math.random().toString()}
                  result={result}
                  muid={activeMuid}
                />
              ))}
          </div>
        </>
      )}
    </div>
  );
}
