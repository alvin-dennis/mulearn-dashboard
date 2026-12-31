import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  params: new URLSearchParams(),
  enabled: { countries: [] as boolean[], zones: [] as boolean[] },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => "/dashboard/search/campuses",
  useSearchParams: () => mocks.params,
}));
vi.mock("../hooks", () => ({
  useSearchCampuses: (
    _q: string,
    _t: unknown,
    filters: Record<string, string | undefined>,
  ) => ({
    items: [],
    total: 0,
    isLoading: false,
    error: null,
    refetch: vi.fn(),
    searchQuery: "",
    setSearchQuery: vi.fn(),
    searchType: undefined,
    setSearchType: vi.fn(),
    filters,
    setFilters: vi.fn(),
    hasNextPage: false,
    fetchNextPage: vi.fn(),
    isFetchingNextPage: false,
  }),
}));
vi.mock("@/features/organizations/hooks", () => ({
  useCountriesDropdown: (enabled: boolean) => {
    mocks.enabled.countries.push(enabled);
    return { data: [{ label: "India", value: "IN" }] };
  },
  useStatesDropdown: () => ({ data: [] }),
  useAffiliations: () => ({ data: [] }),
}));
vi.mock("@/features/manage-locations/hooks", () => ({
  useZoneDropdown: (enabled: boolean) => {
    mocks.enabled.zones.push(enabled);
    return { data: [] };
  },
}));

import { CampusesSearchClient } from "./CampusesSearchClient";

describe("CampusesSearchClient filter options", () => {
  beforeEach(() => {
    mocks.params = new URLSearchParams();
    mocks.enabled.countries = [];
    mocks.enabled.zones = [];
  });

  it("does not load filter options until the filters are used", () => {
    render(<CampusesSearchClient />);
    expect(mocks.enabled.countries.at(-1)).toBe(false);
    expect(screen.getByText("No campuses match")).toBeVisible();
  });

  it("loads filter options when the filters open", () => {
    render(<CampusesSearchClient />);
    fireEvent.click(screen.getByRole("button", { name: "Filters" }));
    expect(mocks.enabled.countries.at(-1)).toBe(true);
    expect(mocks.enabled.zones.at(-1)).toBe(true);
  });

  it("names a filter that comes preset from the URL", () => {
    mocks.params = new URLSearchParams("countryId=IN");
    render(<CampusesSearchClient />);
    expect(mocks.enabled.countries.at(-1)).toBe(true);
    expect(screen.getByRole("button", { name: "Remove India" })).toBeVisible();
    expect(screen.getByText("No campuses match these filters")).toBeVisible();
  });
});
