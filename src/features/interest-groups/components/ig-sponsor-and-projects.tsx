"use client";

import { ExternalLink, Handshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RemoteImage } from "@/components/ui/remote-image";
import { CardPager, useCardPages } from "@/features/shared";
import type {
  IgImpactProject,
  InterestGroupDetail,
} from "../schemas/interest-groups.schema";

interface IgSponsorChipProps {
  isSponsored?: boolean;
  name?: string | null;
  logo?: string | null;
}

/** "Sponsored by {company}" — shown only while a company sponsors the IG. */
export function IgSponsorChip({ isSponsored, name, logo }: IgSponsorChipProps) {
  if (!isSponsored || !name) return null;
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
      <RemoteImage
        src={logo}
        alt=""
        width={16}
        height={16}
        className="h-4 w-4 rounded-sm object-cover"
        fallback={<Handshake className="h-3.5 w-3.5" aria-hidden="true" />}
      />
      Sponsored by {name}
    </span>
  );
}

// Project links are user-entered: render only web URLs.
const isWebUrl = (url: string) => /^https?:\/\//i.test(url.trim());

const PROJECTS_PER_PAGE = 6;

/** Projects the IG built, with their public links. */
export function IgImpactProjects({
  projects,
}: {
  projects: IgImpactProject[];
}) {
  const { visible, pager } = useCardPages(projects, PROJECTS_PER_PAGE);

  if (projects.length === 0) return null;
  return (
    <section aria-labelledby="ig-impact-projects" className="space-y-4">
      <h2
        id="ig-impact-projects"
        className="text-lg font-bold text-foreground sm:text-xl"
      >
        Impact projects
      </h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((project) => {
          const links = (project.links ?? []).filter((l) => isWebUrl(l.url));
          return (
            <li key={project.id}>
              <Card className="h-full gap-0 overflow-hidden rounded-2xl p-0 shadow-none">
                <RemoteImage
                  src={project.image}
                  alt=""
                  width={640}
                  height={360}
                  className="aspect-video w-full object-cover"
                />
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <h3 className="font-semibold text-foreground wrap-anywhere">
                    {project.title}
                  </h3>
                  {project.description && (
                    <p
                      className="line-clamp-3 text-sm text-muted-foreground wrap-anywhere"
                      title={project.description}
                    >
                      {project.description}
                    </p>
                  )}
                  {links.length > 0 && (
                    <div className="mt-auto flex flex-wrap gap-2 pt-2">
                      {links.map((link) => (
                        <Button
                          key={link.url}
                          asChild
                          variant="outline"
                          size="sm"
                        >
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {link.label || "Link"}
                            <ExternalLink aria-hidden="true" />
                          </a>
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
      <CardPager label="projects" {...pager} />
    </section>
  );
}

const PARTNER_LINKS = [
  { key: "website", label: "Website" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "github", label: "GitHub" },
  { key: "instagram", label: "Instagram" },
] as const;

/**
 * The IG's community partners. Built but not shown yet: see ARE_PARTNERS_READY
 * in interest-group-detail-client.tsx.
 */
export function IgCommunityPartners({
  partners,
}: {
  partners: NonNullable<InterestGroupDetail["community_partners"]>;
}) {
  const { visible, pager } = useCardPages(partners, PROJECTS_PER_PAGE);

  if (partners.length === 0) return null;
  return (
    <section aria-labelledby="ig-community-partners" className="space-y-4">
      <h2
        id="ig-community-partners"
        className="text-lg font-bold text-foreground sm:text-xl"
      >
        Community Partners
      </h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((partner) => {
          const links = PARTNER_LINKS.flatMap(({ key, label }) => {
            const href = partner[key];
            return href && isWebUrl(href) ? [{ href, label }] : [];
          });
          return (
            <li key={partner.id}>
              <Card className="h-full gap-3 rounded-2xl p-4 shadow-none">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-blue/10 font-bold text-brand-blue">
                    <RemoteImage
                      src={partner.logo_key}
                      alt=""
                      width={40}
                      height={40}
                      className="size-full object-contain"
                      fallback={partner.name.charAt(0).toUpperCase()}
                    />
                  </div>
                  <h3 className="min-w-0 font-semibold text-foreground wrap-anywhere">
                    {partner.name}
                  </h3>
                </div>
                {partner.description && (
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {partner.description}
                  </p>
                )}
                {links.length > 0 && (
                  <div className="mt-auto flex flex-wrap gap-2">
                    {links.map(({ href, label }) => (
                      <Button key={label} asChild variant="outline" size="sm">
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {label}
                          <span className="sr-only"> of {partner.name}</span>
                        </a>
                      </Button>
                    ))}
                  </div>
                )}
              </Card>
            </li>
          );
        })}
      </ul>
      <CardPager label="partners" {...pager} />
    </section>
  );
}
