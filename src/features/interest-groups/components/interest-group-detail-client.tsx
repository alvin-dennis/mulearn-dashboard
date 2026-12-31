/**
 * Interest Group Detail Client Component
 *
 * 📍 src/features/interest-groups/components/interest-group-detail-client.tsx
 */

"use client";

import {
  AlignLeft,
  BookOpen,
  Briefcase,
  Calendar,
  Clock,
  ExternalLink,
  FileText,
  Github,
  Globe,
  Handshake,
  Instagram,
  Linkedin,
  Sparkles,
  Twitter,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MarkdownRenderer } from "@/components/ui/markdown-renderer";
import { RemoteImage } from "@/components/ui/remote-image";
import { IGIcon, useInterestGroupDetail } from "@/features/interest-groups";
import { formatContentDate } from "@/features/weekly-twitches/lib/format-date";
import { cn } from "@/lib/utils";
import { getClusterStyle } from "../lib/cluster";
import { IgImpactProjects, IgSponsorChip } from "./ig-sponsor-and-projects";
import { PersonCard } from "./person-card";

interface InterestGroupDetailClientProps {
  /**
   * Learning circles section. Passed in by the page because importing the
   * learning-circle feature here would create a circular dependency.
   */
  learningCircles?: ReactNode;
}

export function InterestGroupDetailClient({
  learningCircles,
}: InterestGroupDetailClientProps) {
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const { data, isLoading, error } = useInterestGroupDetail(id || "");
  const group = data?.response?.interestGroup;

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] sm:min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex gap-2">
            <div className="h-3 w-3 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
            <div className="h-3 w-3 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
            <div className="h-3 w-3 animate-bounce rounded-full bg-primary" />
          </div>
          <p className="text-sm font-medium text-muted-foreground">
            Loading interest group…
          </p>
        </div>
      </div>
    );
  }

  if (error || !group) {
    const isServerError =
      error &&
      "status" in error &&
      typeof error.status === "number" &&
      error.status >= 500;
    return (
      <div className="w-full space-y-6">
        <BackLink href="/dashboard/interest-groups">Interest groups</BackLink>
        <div className="rounded-2xl border border-destructive/20 bg-destructive/10 p-8 text-center">
          <h3 className="text-lg font-semibold text-destructive">
            {isServerError ? "Server Error" : "Interest Group Not Found"}
          </h3>
          <p className="mt-2 text-sm text-destructive/80">
            {isServerError
              ? "We're experiencing technical difficulties loading this interest group. Please try again later or contact support if the issue persists."
              : "The interest group you're looking for doesn't exist or has been removed."}
          </p>
        </div>
      </div>
    );
  }

  // ── Helpers ───────────────────────────────────────────────
  const cluster = getClusterStyle(group.category);
  const officeHoursSessions = (group.media_content_links ?? []).filter(
    (link) =>
      link.content_type === "office_hours" && link.status !== "completed",
  );

  const OFFICE_HOURS_STATUS_COLORS: Record<string, string> = {
    upcoming: "app-status-applied",
    ongoing: "app-status-accepted",
    completed: "ig-status-cancelled",
  };

  const hasContent =
    group.about ||
    group.prerequisites?.length ||
    group.career_opportunities?.length ||
    group.top_blogs?.length ||
    group.people_to_follow?.length ||
    group.mentors?.length ||
    group.leads?.length ||
    group.thinktank ||
    group.office_hours ||
    group.resource ||
    officeHoursSessions.length ||
    group.community_partners?.length;

  return (
    <div className="w-full space-y-6">
      <BackLink href="/dashboard/interest-groups">Interest groups</BackLink>

      {group.cover_image && (
        <div className="relative h-36 overflow-hidden rounded-2xl empty:hidden sm:h-52">
          <RemoteImage
            src={group.cover_image}
            alt=""
            fill
            priority
            className="object-cover"
          />
        </div>
      )}

      <header className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <IGIcon
          key={group.id}
          src={group.icon_image ?? group.icon}
          size={56}
          className={cn("rounded-xl border-0", cluster?.chipClass)}
        />
        <div className="min-w-0 flex-1 space-y-3">
          <h1 className="text-2xl font-bold text-foreground wrap-anywhere md:text-3xl">
            {group.name}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            {group.category && (
              <Badge variant="secondary" className={cluster?.chipClass}>
                {cluster?.label ?? group.category}
              </Badge>
            )}
            {group.code && <Badge variant="secondary">{group.code}</Badge>}
            {group.status && (
              <Badge
                variant={
                  group.status.toLowerCase() === "active"
                    ? "success"
                    : "secondary"
                }
                className="capitalize"
              >
                {group.status}
              </Badge>
            )}
            <IgSponsorChip
              isSponsored={group.is_sponsored}
              name={group.sponsor_company_name}
              logo={group.sponsor_company_logo}
            />
          </div>
          {group.members != null && (
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">
                {group.members.toLocaleString()}
              </strong>{" "}
              {group.members === 1 ? "member" : "members"}
            </p>
          )}
        </div>
      </header>

      {/* ── Content grid ── */}
      <div className="grid gap-6 md:gap-8 lg:grid-cols-12 min-w-0">
        {/* Main column */}
        <div className="space-y-6 md:space-y-8 lg:col-span-8 min-w-0">
          {/* About */}
          {group.about && (
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
              <div className="mb-4 sm:mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-brand-blue/10 p-2 text-brand-blue">
                  <AlignLeft className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                  About
                </h2>
              </div>
              <MarkdownRenderer
                content={group.about}
                className="text-sm sm:text-base"
              />
            </div>
          )}

          {learningCircles}

          {/* Prerequisites */}
          {group.prerequisites && group.prerequisites.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
              <div className="mb-4 sm:mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-brand-blue/10 p-2 text-brand-blue">
                  <BookOpen className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                  Prerequisites
                </h2>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {group.prerequisites.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 p-3 rounded-xl bg-muted/30 border border-transparent hover:border-border transition-colors"
                  >
                    <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-blue" />
                    <span className="text-sm font-medium text-foreground/90 leading-relaxed">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Career Opportunities */}
          {group.career_opportunities &&
            group.career_opportunities.length > 0 && (
              <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                <div className="mb-4 sm:mb-6 flex items-center gap-3">
                  <div className="rounded-xl bg-brand-blue/10 p-2 text-brand-blue">
                    <Briefcase className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                    Career Opportunities
                  </h2>
                </div>
                <div className="flex flex-wrap gap-3">
                  {group.career_opportunities.map((opp) => (
                    <span
                      key={opp}
                      className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-sm font-medium text-foreground"
                    >
                      {opp}
                    </span>
                  ))}
                </div>
              </div>
            )}

          {/* Top Blogs */}
          {group.top_blogs && group.top_blogs.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
              <div className="mb-4 sm:mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-brand-blue/10 p-2 text-brand-blue">
                  <FileText className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                  Top Blogs
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 justify-items-stretch">
                {group.top_blogs.map((blog) => (
                  <a
                    key={blog.url}
                    href={blog.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col justify-between rounded-2xl border border-border/60 bg-muted/20 p-4 sm:p-5 transition-all hover:bg-card hover:border-primary/30 hover:shadow-md group/card"
                  >
                    <span className="text-sm sm:text-base font-semibold text-foreground group-hover/card:text-primary transition-colors line-clamp-2">
                      {blog.title}
                    </span>
                    <div className="mt-3 sm:mt-4 flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      <span>Read Article</span>
                      <ExternalLink className="h-3 w-3 transition-transform group-hover/card:translate-x-1" />
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* People to Follow */}
          {group.people_to_follow && group.people_to_follow.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
              <div className="mb-4 sm:mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-brand-blue/10 p-2 text-brand-blue">
                  <Users className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                  People to Follow
                </h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {group.people_to_follow.map((person) => (
                  <div
                    key={person.name}
                    className="flex w-full min-w-0 items-start gap-3 sm:gap-4 rounded-2xl border border-border/60 bg-muted/20 p-4 sm:p-5 transition-all hover:border-border hover:bg-card hover:shadow-sm overflow-hidden"
                  >
                    <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full bg-muted text-sm sm:text-lg font-bold text-muted-foreground">
                      {person.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-foreground">{person.name}</p>
                      {person.designation && (
                        <p className="text-sm text-muted-foreground">
                          {person.designation}
                        </p>
                      )}
                      {person.twitter && (
                        <a
                          href={`https://twitter.com/${person.twitter.replace("@", "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline hover:text-primary/80"
                        >
                          <Twitter className="h-3 w-3" />
                          {person.twitter}
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mentors – full cards in main column */}
          {group.mentors && group.mentors.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
              <div className="mb-4 sm:mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-brand-blue/10 p-2 text-brand-blue">
                  <Sparkles className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                  Mentors
                </h2>
              </div>
              <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 place-items-stretch">
                {group.mentors.map((mentor, i) => (
                  <PersonCard
                    key={mentor.muid ?? mentor.full_name ?? i}
                    {...mentor}
                  />
                ))}
              </div>
            </div>
          )}

          {/* No content fallback */}
          {!hasContent && (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-8 sm:p-16 text-center">
              <div className="rounded-full bg-muted p-3 sm:p-4 mb-3 sm:mb-4">
                <Sparkles className="h-6 w-6 sm:h-8 sm:w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-foreground">
                No Details Yet
              </h3>
              <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-md">
                This interest group is brand new and hasn't been populated with
                details yet. Check back soon!
              </p>
            </div>
          )}
        </div>

        {/* ── Sidebar ── */}
        <div className="space-y-6 lg:col-span-4 min-w-0">
          <div className="space-y-6 lg:sticky lg:top-23">
            {/* Quick Links */}
            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className="border-b border-border/50 bg-muted/30 px-4 sm:px-6 py-3 sm:py-4">
                <h3 className="text-base sm:text-lg font-bold text-foreground">
                  Quick Links
                </h3>
              </div>
              <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
                {/* Office Hours */}
                {group.office_hours && (
                  <div className="flex items-start gap-4">
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-warning/10 text-warning">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Office Hours
                      </p>
                      <p className="mt-1 text-sm font-semibold text-foreground">
                        {group.office_hours}
                      </p>
                    </div>
                  </div>
                )}

                {group.resource && (
                  <div className="pt-2">
                    <Button className="w-full" asChild>
                      <Link
                        href={group.resource}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Access Resources
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {officeHoursSessions.length > 0 && (
              <div className="overflow-hidden rounded-2xl border border-border bg-card">
                <div className="border-b border-border/50 bg-muted/30 px-4 sm:px-6 py-3 sm:py-4">
                  <h3 className="text-base sm:text-lg font-bold text-foreground">
                    Office Hours Sessions
                  </h3>
                </div>
                <div className="p-4 sm:p-6 space-y-3">
                  {officeHoursSessions.map((session) => (
                    <div
                      key={session.id}
                      className="flex items-start gap-3 rounded-xl border border-border/60 bg-muted/20 p-3"
                    >
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-warning/10 text-warning">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-foreground line-clamp-2">
                            {session.title}
                          </p>
                          {session.status && (
                            <span
                              className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                                OFFICE_HOURS_STATUS_COLORS[session.status] ?? ""
                              }`}
                            >
                              {session.status}
                            </span>
                          )}
                        </div>
                        {session.date && (
                          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            {formatContentDate(session.date)}
                          </p>
                        )}
                        {session.link && (
                          <a
                            href={session.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                          >
                            <ExternalLink className="h-3 w-3" />
                            Join Meeting
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                  <Link
                    href="/dashboard/weekly-twitches"
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm font-semibold text-foreground transition-all hover:border-primary/50 hover:text-primary"
                  >
                    View All Office Hours
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {group.thinktank && group.thinktank.length > 0 && (
              <div className="overflow-hidden rounded-2xl border border-border bg-card">
                <div className="border-b border-border/50 bg-muted/30 px-4 sm:px-6 py-3 sm:py-4">
                  <h3 className="text-base sm:text-lg font-bold text-foreground">
                    Think Tanks
                  </h3>
                </div>
                <div className="p-6">
                  <div className="space-y-3">
                    {group.thinktank.map((person, i) => (
                      <PersonCard
                        key={person.muid ?? person.full_name ?? i}
                        {...person}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {group.leads && group.leads.length > 0 && (
              <div className="overflow-hidden rounded-2xl border border-border bg-card">
                <div className="border-b border-border/50 bg-muted/30 px-4 sm:px-6 py-3 sm:py-4">
                  <h3 className="text-base sm:text-lg font-bold text-foreground">
                    Community Leads
                  </h3>
                </div>
                <div className="p-6">
                  <div className="space-y-3">
                    {group.leads.map((lead, i) => (
                      <PersonCard
                        key={lead.muid ?? lead.full_name ?? i}
                        {...lead}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Community Partners ── */}
            {/*   {group.community_partners &&
              group.community_partners.length > 0 && (
                <div className="overflow-hidden rounded-2xl border border-border bg-card">
                  <div className="border-b border-border/50 bg-muted/30 px-4 sm:px-6 py-3 sm:py-4">
                    <div className="flex items-center gap-2">
                      <Handshake className="h-4 w-4 text-primary" />
                      <h3 className="text-base sm:text-lg font-bold text-foreground">
                        Community Partners
                      </h3>
                    </div>
                  </div>
                  <div className="p-4 sm:p-6 space-y-3">
                    {group.community_partners.map((partner) => {
                      const partnerHref = partner.website || undefined;
                      const PartnerLink = partnerHref
                        ? (props: AnchorHTMLAttributes<HTMLAnchorElement>) => (
                            <a
                              href={partnerHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              {...props}
                            />
                          )
                        : undefined;
                      const cardContent = (
                        <div className="flex items-start gap-3">
                          <RemoteImage
                            src={partner.logo_key}
                            alt={partner.name}
                            width={40}
                            height={40}
                            className="h-10 w-10 shrink-0 rounded-xl object-contain border border-border/60 bg-background p-1"
                            fallback={
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold text-sm">
                                {partner.name.charAt(0).toUpperCase()}
                              </div>
                            }
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-foreground truncate">
                              {partner.name}
                            </p>
                            {partner.description && (
                              <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                                {partner.description}
                              </p>
                            )}
                            {(partner.linkedin ||
                              partner.github ||
                              partner.website ||
                              partner.instagram) && (
                              <div className="flex items-center gap-2 mt-1.5">
                                {partner.website && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-muted/60 px-2 py-0.5 text-xs font-medium text-primary">
                                    <Globe className="h-3 w-3" />
                                    Website
                                  </span>
                                )}
                                {partner.linkedin && (
                                  <a
                                    href={partner.linkedin}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`${partner.name} LinkedIn`}
                                    className="text-muted-foreground hover:text-brand-blue transition-colors"
                                  >
                                    <Linkedin className="h-3.5 w-3.5" />
                                  </a>
                                )}
                                {partner.github && (
                                  <a
                                    href={partner.github}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`${partner.name} GitHub`}
                                    className="text-muted-foreground hover:text-foreground transition-colors"
                                  >
                                    <Github className="h-3.5 w-3.5" />
                                  </a>
                                )}
                                {partner.instagram && (
                                  <a
                                    href={partner.instagram}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`${partner.name} Instagram`}
                                    className="text-muted-foreground hover:text-chart-5 transition-colors"
                                  >
                                    <Instagram className="h-3.5 w-3.5" />
                                  </a>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                      return (
                        <Card
                          key={partner.id}
                          className="rounded-2xl border border-border/60 bg-muted/20 p-3 transition-all hover:border-primary/30 hover:bg-card"
                        >
                          {PartnerLink ? (
                            <PartnerLink className="block text-left hover:opacity-80 transition-opacity">
                              {cardContent}
                            </PartnerLink>
                          ) : (
                            cardContent
                          )}
                        </Card>
                      );
                    })}
                  </div>
                </div>
              )} */}

            {/* Support / Help Box */}
            <div className="rounded-2xl border border-border bg-card p-4 text-center sm:p-6">
              <p className="text-sm font-medium text-muted-foreground">
                Need help or have questions? Reach out to the leads or think
                tank members.
              </p>
            </div>

            {/* Release 1.91: impact projects ship with the IG detail. */}
            <IgImpactProjects projects={group.impact_projects ?? []} />
          </div>
        </div>
      </div>
    </div>
  );
}
