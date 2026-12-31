import { Code2, FileText, Github, Linkedin, Mail } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RemoteImage } from "@/components/ui/remote-image";
import { cn } from "@/lib/utils";

type SocialsMap = {
  github?: string | null;
  facebook?: string | null;
  instagram?: string | null;
  linkedin?: string | null;
  dribble?: string | null;
  behance?: string | null;
  stackoverflow?: string | null;
  medium?: string | null;
  hackerrank?: string | null;
};

interface SocialLink {
  href: string;
  label: string;
  icon: ReactNode;
}

export function buildSocialLinks(socials?: SocialsMap | null): SocialLink[] {
  if (!socials) return [];
  const links: SocialLink[] = [];

  if (socials.github)
    links.push({
      href: `https://github.com/${socials.github}`,
      label: "Github",
      icon: <Github className="h-4 w-4" />,
    });
  if (socials.linkedin)
    links.push({
      href: socials.linkedin.startsWith("http")
        ? socials.linkedin
        : `https://linkedin.com/in/${socials.linkedin}`,
      label: "LinkedIn",
      icon: <Linkedin className="h-4 w-4" />,
    });
  if (socials.stackoverflow)
    links.push({
      href: `https://stackoverflow.com/users/${socials.stackoverflow}`,
      label: "Stack Overflow",
      icon: <Code2 className="h-4 w-4" />,
    });
  if (socials.medium)
    links.push({
      href: socials.medium.startsWith("http")
        ? socials.medium
        : `https://medium.com/@${socials.medium}`,
      label: "Medium",
      icon: <FileText className="h-4 w-4" />,
    });

  return links;
}

interface PersonProps {
  muid?: string | null;
  full_name?: string | null;
  email?: string | null;
  profile_pic?: string | null;
  socials?: SocialsMap | null;
}

export function PersonPhoto({
  name,
  picture,
  className,
}: {
  name: string;
  picture?: string | null;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm font-bold text-brand-blue",
        className,
      )}
    >
      <RemoteImage
        src={picture}
        alt=""
        width={40}
        height={40}
        className="size-full object-cover"
        fallback={name.charAt(0).toUpperCase()}
      />
    </div>
  );
}

function PersonName({ name, muid }: { name: string; muid?: string | null }) {
  if (!muid) return <>{name}</>;
  return (
    <Link
      href={`/profile/${muid}`}
      prefetch={false}
      className="rounded-sm outline-none hover:text-brand-blue focus-visible:ring-2 focus-visible:ring-ring"
    >
      {name}
    </Link>
  );
}

interface PersonRowProps extends PersonProps {
  /** What they do here, e.g. "Lead". */
  position: string;
}

/** One person in a sidebar list. */
export function PersonRow({
  muid,
  full_name,
  email,
  profile_pic,
  socials,
  position,
}: PersonRowProps) {
  const name = full_name || "—";
  const links = [
    ...(email
      ? [
          {
            href: `mailto:${email}`,
            label: "Email",
            icon: <Mail className="size-4" />,
          },
        ]
      : []),
    ...buildSocialLinks(socials),
  ];

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 first:pt-0 last:pb-0">
      <PersonPhoto name={name} picture={profile_pic} />
      <div className="min-w-0 flex-1 basis-32">
        <p className="text-sm font-semibold text-foreground wrap-anywhere">
          <PersonName name={name} muid={muid} />
        </p>
        <p className="text-xs text-muted-foreground wrap-anywhere">
          {[position, muid].filter(Boolean).join(" · ")}
        </p>
      </div>
      {links.length > 0 && (
        <div className="flex flex-wrap">
          {links.map((link) => (
            <Button
              key={link.label}
              asChild
              variant="ghost"
              size="icon"
              className="size-8"
            >
              <a
                href={link.href}
                {...(link.label !== "Email" && {
                  target: "_blank",
                  rel: "noopener noreferrer",
                })}
                title={link.label}
                aria-label={
                  link.label === "Email"
                    ? `Email ${name}`
                    : `${name} on ${link.label} (opens in a new tab)`
                }
              >
                {link.icon}
              </a>
            </Button>
          ))}
        </div>
      )}
    </li>
  );
}

export interface PersonCardProps {
  name: string;
  muid?: string | null;
  picture?: string | null;
  detail?: string | null;
  /** "Mentor", "To follow" or "Think tank". */
  tag: string;
  links: { href: string; label: string }[];
}

/** One mentor or person to follow, with their links as buttons. */
export function PersonCard({
  name,
  muid,
  picture,
  detail,
  tag,
  links,
}: PersonCardProps) {
  return (
    <Card className="h-full items-start gap-3 rounded-2xl p-4 shadow-none">
      <div className="flex items-center gap-3">
        <PersonPhoto name={name} picture={picture} />
        <h3 className="min-w-0 font-semibold text-foreground wrap-anywhere">
          <PersonName name={name} muid={muid} />
        </h3>
      </div>
      {detail && (
        <p className="text-sm text-muted-foreground wrap-anywhere">{detail}</p>
      )}
      <Badge variant={tag === "Mentor" ? "default" : "secondary"}>{tag}</Badge>
      {links.length > 0 && (
        <div className="mt-auto flex flex-wrap gap-2">
          {links.map((link) => (
            <Button key={link.href} asChild variant="outline" size="sm">
              <a href={link.href} target="_blank" rel="noopener noreferrer">
                {link.label}
                <span className="sr-only">
                  {" "}
                  profile of {name} (opens in a new tab)
                </span>
              </a>
            </Button>
          ))}
        </div>
      )}
    </Card>
  );
}
