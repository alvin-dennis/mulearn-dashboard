import fs from "node:fs";
import path from "node:path";
import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StateDisplay } from "@/components/ui/state-display";
import {
  type ChangelogChange,
  type ChangelogLink,
  type ChangelogRelease,
  parseChangelog,
} from "@/lib/changelog";
import { ChangelogView, type ReleaseView } from "./changelog-view";
import { ContributorAvatar } from "./contributor-avatar";

export const metadata: Metadata = {
  title: "Changelog",
  description: "View the latest updates and changes.",
};

export const dynamic = "force-static";

const LINK_CLASS =
  "text-brand-blue underline-offset-4 hover:underline wrap-anywhere";

const components: Components = {
  // The version is an h3, so headings inside its notes start below that.
  h1: ({ children }) => (
    <h4 className="mt-6 text-lg font-bold text-foreground">{children}</h4>
  ),
  h2: ({ children }) => (
    <h5 className="mt-5 text-base font-semibold text-foreground">{children}</h5>
  ),
  h3: ({ children }) => (
    <h6 className="mt-4 text-sm font-semibold text-foreground">{children}</h6>
  ),
  ul: ({ children }) => (
    <ul className="my-2 list-disc space-y-1.5 pl-5">{children}</ul>
  ),
  p: ({ children }) => <p className="my-2 first:mt-0 last:mb-0">{children}</p>,
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={LINK_CLASS}
    >
      {children}
    </a>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-foreground">{children}</strong>
  ),
  code: ({ children }) => (
    <code className="rounded-md border border-border/50 bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
      {children}
    </code>
  ),
  hr: () => null,
};

function Markdown({ children }: { children: string }) {
  return (
    <div className="max-w-4xl text-sm leading-relaxed text-muted-foreground wrap-anywhere">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={components}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

function References({ references, authors }: ChangelogChange) {
  const links = [...references, ...authors];
  if (links.length === 0) return null;
  return (
    <p className="mt-1 flex flex-wrap gap-x-3 text-xs">
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`${LINK_CLASS} py-1`}
        >
          {link.label}
        </a>
      ))}
    </p>
  );
}

function toView(release: ChangelogRelease): ReleaseView {
  return {
    version: release.version,
    contributors: getContributors([release]),
    changes: release.changes.map((change, index) => ({
      id: `${release.version}-${index}`,
      kind: change.kind,
      searchText: [
        change.text,
        ...[...change.references, ...change.authors].map((link) => link.label),
      ].join(" "),
      content: (
        <>
          <Markdown>{change.text}</Markdown>
          <References {...change} />
        </>
      ),
    })),
    notes: release.notes
      ? {
          searchText: release.notes,
          content: <Markdown>{release.notes}</Markdown>,
        }
      : undefined,
  };
}

function getContributors(releases: ChangelogRelease[]): ChangelogLink[] {
  const authors = releases.flatMap((release) =>
    release.changes.flatMap((change) => change.authors),
  );
  return [...new Map(authors.map((author) => [author.href, author])).values()];
}

export default function ChangelogPage() {
  const changelogPath = path.join(process.cwd(), "CHANGELOG.md");
  const releases = fs.existsSync(changelogPath)
    ? parseChangelog(fs.readFileSync(changelogPath, "utf8"))
    : [];
  const contributors = getContributors(releases);

  return (
    <div id="top" className="space-y-5">
      <PageHeader
        title={
          <>
            What&apos;s new in <span className="text-brand-blue">µLearn</span>
          </>
        }
        description="Stay up to date with the latest changes to µLearn Dashboard! Since the first release, we've been working hard to make the platform the best it can be. Thanks everyone for your feedback!"
        action={
          <Button asChild variant="outline" className="w-fit shrink-0">
            <a
              href="https://mulearn.org/donate"
              target="_blank"
              rel="noopener noreferrer"
            >
              Give us some support!
              <ExternalLink className="size-4" aria-hidden="true" />
              <span className="sr-only">(donate, opens in a new tab)</span>
            </a>
          </Button>
        }
      />

      {releases.length === 0 ? (
        <StateDisplay
          variant="no-results"
          title="No changelog available yet"
          description="New versions are listed here."
        />
      ) : (
        <ChangelogView releases={releases.map(toView)} />
      )}

      {contributors.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Credits</CardTitle>
            <CardDescription>
              The people who built these releases.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-wrap gap-2">
              {contributors.map((contributor) => (
                <li key={contributor.href}>
                  <Button
                    asChild
                    variant="secondary"
                    className="h-auto py-1 pr-3 pl-1"
                  >
                    <a
                      href={contributor.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ContributorAvatar
                        contributor={contributor}
                        className="size-7"
                      />
                      {contributor.label}
                    </a>
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end">
        <Button asChild variant="outline" size="sm">
          <a href="#top">Back to the top &uarr;</a>
        </Button>
      </div>
    </div>
  );
}
