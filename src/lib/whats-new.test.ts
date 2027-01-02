import { describe, expect, it } from "vitest";
import { getWhatsNew } from "./whats-new";

const release = (minor: string[], patch: string[]) =>
  [
    "# mulearn-dashboard",
    "## 2.1.0",
    ...(minor.length ? ["### Minor Changes", ...minor] : []),
    ...(patch.length ? ["### Patch Changes", ...patch] : []),
    "## 2.0.0",
    "### Minor Changes",
    "- **Old** — not the newest release.",
  ].join("\n\n");

describe("getWhatsNew", () => {
  it("has no highlights for a release with only patches", () => {
    expect(getWhatsNew(release([], ["- **Fix** — a fix."]))).toEqual({
      version: "2.1.0",
      highlights: [],
      changeCount: 1,
    });
  });

  it("highlights a release with only minor changes", () => {
    const latest = getWhatsNew(release(["- **Search** — find people."], []));
    expect(latest?.highlights).toEqual([
      { title: "Search", text: "Find people." },
    ]);
  });

  it("highlights the minor changes of a mixed release and counts them all", () => {
    const changelog = release(
      ["- **Search** — find `people` in [one place](https://x.test)."],
      ["- **Fix** — a fix."],
    );
    expect(getWhatsNew(changelog)).toEqual({
      version: "2.1.0",
      highlights: [{ title: "Search", text: "Find people in one place." }],
      changeCount: 2,
    });
  });

  it("highlights major changes", () => {
    const changelog = release(["- **Big** — new."], []).replace(
      "### Minor",
      "### Major",
    );
    expect(getWhatsNew(changelog)?.highlights).toHaveLength(1);
  });

  it("keeps the first three, in changelog order", () => {
    const changelog = release(
      ["One", "Two", "Three", "Four"].map((name) => `- **${name}** — text.`),
      [],
    );
    const latest = getWhatsNew(changelog);
    expect(latest?.highlights.map((highlight) => highlight.title)).toEqual([
      "One",
      "Two",
      "Three",
    ]);
    expect(latest?.changeCount).toBe(4);
  });

  it("shows the text alone when a change has no title", () => {
    const changelog = release(["- The limit is now six.\n\n  More text."], []);
    expect(getWhatsNew(changelog)?.highlights).toEqual([
      { title: undefined, text: "The limit is now six." },
    ]);
  });

  it("is empty without a release", () => {
    expect(getWhatsNew("")).toBeNull();
  });
});
