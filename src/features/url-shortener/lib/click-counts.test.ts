import { describe, expect, it } from "vitest";
import { toCounts, toDailyClicks } from "./click-counts";

describe("toCounts", () => {
  it("sorts by clicks, adds shares and names blanks", () => {
    expect(toCounts({ Kochi: 1, "": 3 })).toEqual([
      { name: "Unknown", clicks: 3, share: "75.0%" },
      { name: "Kochi", clicks: 1, share: "25.0%" },
    ]);
  });
});

describe("toDailyClicks", () => {
  it("adds up each day's clicks, oldest day first", () => {
    const days = toDailyClicks([
      ["2026-12-28T10:00:00.000Z", 1],
      ["2026-12-26T10:00:00.000Z", 1],
      ["2026-12-28T10:05:00.000Z", 1],
    ]);
    expect(days.map(({ clicks }) => clicks)).toEqual([1, 2]);
  });
});
