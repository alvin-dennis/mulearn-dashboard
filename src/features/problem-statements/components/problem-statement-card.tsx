"use client";

import { CalendarClock, Users } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TicketCard } from "@/components/ui/ticket-card";
import {
  formatDate,
  formatDeadline,
  markdownToPlainText,
  participantCount,
  pluralize,
} from "../lib/format";
import type { ProblemStatement } from "../types/problem-statement.types";
import { ProblemStatementCompany } from "./problem-statement-company";
import {
  creatorAsOnBehalfOf,
  ProblemStatementOnBehalfOf,
} from "./problem-statement-on-behalf-of";
import { ProblemStatementStatusBadges } from "./problem-statement-status-badge";

interface ProblemStatementCardProps {
  statement: ProblemStatement;
  isManageView?: boolean;
  /** Admin-only: show the user a statement was drafted on behalf of */
  showOnBehalfOf?: boolean;
  onView: (statement: ProblemStatement) => void;
}

export function ProblemStatementCardComponent({
  statement,
  isManageView = false,
  showOnBehalfOf = false,
  onView,
}: ProblemStatementCardProps) {
  const participants = participantCount(statement.interaction_counts);
  const extraSkills = statement.skills.length - 2;
  const href = isManageView
    ? `/dashboard/manage-problem-statements/${statement.id}`
    : `/dashboard/problem-statements/${statement.id}`;

  return (
    <TicketCard
      date={statement.deadline}
      caption="deadline"
      emptyLabel="No"
      isMuted={!statement.is_open}
      // The title's link covers the card; the buttons sit above it.
      className="relative transition-colors focus-within:border-brand-blue hover:border-brand-blue/50"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 text-base leading-snug font-semibold text-foreground wrap-anywhere">
          <Link
            href={href}
            className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
          >
            {statement.title}
          </Link>
        </h2>
        <ProblemStatementStatusBadges
          statement={statement}
          isManageView={isManageView}
          className="shrink-0"
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
        <ProblemStatementCompany company={statement.company} />
        <span className="flex items-center gap-1">
          <Users className="size-3.5" aria-hidden="true" />
          {pluralize(participants, "participant")}
        </span>
        {statement.deadline && (
          <span className="flex items-center gap-1">
            <CalendarClock className="size-3.5" aria-hidden="true" />
            {statement.is_open
              ? formatDeadline(statement.deadline)
              : formatDate(statement.deadline)}
          </span>
        )}
      </div>

      <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground wrap-anywhere">
        {markdownToPlainText(statement.description)}
      </p>

      <ProblemStatementOnBehalfOf
        user={
          showOnBehalfOf
            ? statement.on_behalf_of
            : creatorAsOnBehalfOf(statement.creator)
        }
        className="w-full text-xs"
      />

      <div className="flex flex-wrap gap-1.5">
        <Badge>{statement.category}</Badge>
        {statement.skills.slice(0, 2).map((skill) => (
          <Badge key={skill} variant="secondary">
            {skill}
          </Badge>
        ))}
        {extraSkills > 0 && <Badge variant="secondary">+{extraSkills}</Badge>}
      </div>

      {!isManageView && (
        <div className="mt-auto pt-1">
          <Button
            variant="outline"
            size="sm"
            className="relative z-10"
            aria-label={`Preview ${statement.title}`}
            onClick={() => onView(statement)}
          >
            Preview
          </Button>
        </div>
      )}
    </TicketCard>
  );
}
