import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseChangelog } from "./changelog";

const SAMPLE = `# mulearn-dashboard

## 2.1.0

### Minor Changes

- [#12](https://x.test/pull/12) [\`abc1234\`](https://x.test/commit/abc1234) Thanks [@one](https://x.test/one), [@two](https://x.test/two)! - **Search** — find things.

  A second paragraph.

### Patch Changes

- A plain fix - with a dash.

## 2.0.0

Rebuilt from the ground up.

## Highlights

- **Dark mode**

### A heading
`.replaceAll("\n", "\r\n");

describe("parseChangelog", () => {
  it("separates a change from its references and credits", () => {
    const [release] = parseChangelog(SAMPLE);
    expect(release.version).toBe("2.1.0");
    expect(release.notes).toBe("");
    expect(release.changes).toEqual([
      {
        kind: "new",
        text: "**Search** — find things.\n\nA second paragraph.",
        references: [
          { label: "#12", href: "https://x.test/pull/12" },
          { label: "abc1234", href: "https://x.test/commit/abc1234" },
        ],
        authors: [
          { label: "@one", href: "https://x.test/one" },
          { label: "@two", href: "https://x.test/two" },
        ],
      },
      {
        kind: "fix",
        text: "A plain fix - with a dash.",
        references: [],
        authors: [],
      },
    ]);
  });

  it("keeps a free-form announcement as notes", () => {
    const release = parseChangelog(SAMPLE)[1];
    expect(release.changes).toEqual([]);
    expect(release.notes).toContain("Rebuilt from the ground up.");
    expect(release.notes).toContain("## Highlights");
    expect(release.notes).toContain("### A heading");
  });

  it("loses no entry of the real changelog", () => {
    const content = readFileSync("CHANGELOG.md", "utf8");
    const releases = parseChangelog(content);
    const versions = content.match(/^## \d+\.\d+/gm) ?? [];
    expect(releases).toHaveLength(versions.length);

    const bullets = content.match(/^- /gm) ?? [];
    const shown = releases.flatMap((release) => [
      ...release.changes,
      ...(release.notes.match(/^- /gm) ?? []),
    ]);
    expect(shown).toHaveLength(bullets.length);
    for (const change of releases.flatMap((release) => release.changes)) {
      expect(change.text).not.toMatch(/^\[#|^Thanks/);
    }
  });
});
