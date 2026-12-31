import { describe, expect, it } from "vitest";
import { findActiveHref, NAV_ITEMS } from "@/lib/nav-config";

describe("findActiveHref", () => {
  it("keeps the section lit on detail pages", () => {
    expect(findActiveHref("/dashboard/learning-circle/abc", NAV_ITEMS)).toBe(
      "/dashboard/learning-circle",
    );
  });

  it("picks the longest match", () => {
    expect(
      findActiveHref("/dashboard/management/weekly-twitches", NAV_ITEMS),
    ).toBe("/dashboard/management/weekly-twitches");
    expect(findActiveHref("/dashboard/management/system", NAV_ITEMS)).toBe(
      "/dashboard/management",
    );
  });

  it("doesn't match a sibling that shares a prefix", () => {
    expect(
      findActiveHref("/dashboard/events-archive", NAV_ITEMS),
    ).toBeUndefined();
  });

  it("lights Home only on Home", () => {
    expect(findActiveHref("/dashboard", NAV_ITEMS)).toBe("/dashboard");
    expect(findActiveHref("/dashboard/changelog", NAV_ITEMS)).toBeUndefined();
  });
});
