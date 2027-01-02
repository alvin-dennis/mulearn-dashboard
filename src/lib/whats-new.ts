/** What the What's New popup and dot say about the newest release. */

import { parseChangelog } from "./changelog";

export interface WhatsNewHighlight {
  /** The bold text a change starts with; some changes have none. */
  title?: string;
  text: string;
}

export interface WhatsNewRelease {
  version: string;
  /** The first minor or major changes. Empty when the release only has patches. */
  highlights: WhatsNewHighlight[];
  changeCount: number;
}

const MAX_HIGHLIGHTS = 3;
const NEW_ACCOUNT_MS = 7 * 24 * 60 * 60 * 1000;

function toPlainText(markdown: string): string {
  return markdown
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*|`/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function toHighlight(markdown: string): WhatsNewHighlight {
  const [, title, rest] =
    markdown.match(/^\*\*(.+?)\*\*\s*(?:[—–:-]\s*)?([\s\S]*)$/) ?? [];
  // The popup has room for the first paragraph only.
  const [paragraph] = (rest ?? markdown).split(/\n\s*\n/);
  const text = toPlainText(paragraph);
  return {
    title: title && toPlainText(title),
    text: text.charAt(0).toUpperCase() + text.slice(1),
  };
}

export function getWhatsNew(changelog: string): WhatsNewRelease | null {
  const [latest] = parseChangelog(changelog);
  if (!latest) return null;
  return {
    version: latest.version,
    highlights: latest.changes
      .filter((change) => change.kind === "new")
      .slice(0, MAX_HIGHLIGHTS)
      .map((change) => toHighlight(change.text)),
    changeCount: latest.changes.length,
  };
}

/**
 * New accounts have no "old" to compare with, so they don't see the popup.
 * An unreadable join date counts as an old account.
 */
export function isNewAccount(joined: string | undefined): boolean {
  const joinedAt = Date.parse(joined ?? "");
  return !Number.isNaN(joinedAt) && Date.now() - joinedAt < NEW_ACCOUNT_MS;
}
