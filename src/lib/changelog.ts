/** Reads the changesets-style CHANGELOG.md into releases for the changelog page. */

export type ChangeKind = "new" | "fix";

export interface ChangelogLink {
  label: string;
  href: string;
}

export interface ChangelogChange {
  kind: ChangeKind;
  /** Markdown, without the pull request, commit and credit in front. */
  text: string;
  /** Pull request and commit. */
  references: ChangelogLink[];
  authors: ChangelogLink[];
}

export interface ChangelogRelease {
  version: string;
  changes: ChangelogChange[];
  /** Markdown that isn't a list of changes, like the 5.0.0 announcement. */
  notes: string;
}

const LINK_PATTERN = /\[([^\]]+)\]\(([^)]+)\)/g;
const METADATA_PATTERN =
  /^((?:\[[^\]]+\]\([^)]+\)\s*)+)(?:Thanks\s+(.+?)!)?\s*-\s+/;

function parseLinks(markdown = ""): ChangelogLink[] {
  return Array.from(markdown.matchAll(LINK_PATTERN), ([, label, href]) => ({
    label: label.replaceAll("`", ""),
    href,
  }));
}

function parseChange(item: string, kind: ChangeKind): ChangelogChange {
  // Later lines of an item are indented under its bullet.
  const markdown = item.replace(/^ {2}/gm, "").trim();
  const metadata = markdown.match(METADATA_PATTERN);
  return {
    kind,
    text: metadata ? markdown.slice(metadata[0].length) : markdown,
    references: parseLinks(metadata?.[1]),
    authors: parseLinks(metadata?.[2]),
  };
}

function parseRelease(source: string): ChangelogRelease {
  const [version, ...lines] = source.split("\n");
  const [intro, ...sections] = lines.join("\n").split(/^### /m);
  const changes: ChangelogChange[] = [];
  const notes = [intro];

  for (const section of sections) {
    const heading = section.match(/^(Major|Minor|Patch) Changes[^\n]*\n/);
    if (!heading) {
      notes.push(`### ${section}`);
      continue;
    }
    const kind = heading[1] === "Patch" ? "fix" : "new";
    const [preface, ...items] = section.slice(heading[0].length).split(/^- /m);
    notes.push(preface);
    changes.push(...items.map((item) => parseChange(item, kind)));
  }

  return { version: version.trim(), changes, notes: notes.join("").trim() };
}

export function parseChangelog(content: string): ChangelogRelease[] {
  return content
    .replace(/\r\n/g, "\n")
    .split(/^## (?=\d+\.\d+)/m)
    .slice(1)
    .map(parseRelease);
}
