import { beforeEach, describe, expect, it, vi } from "vitest";

const LISTS: Record<string, string[]> = { college: [], school: [] };

/** Answers like the API: past the end it repeats the last page. */
const get = vi.hoisted(() => vi.fn());
vi.mock("@/api", () => ({ apiClient: { get } }));

import { searchCampuses } from "./search.api";

const names = (prefix: string, count: number) =>
  Array.from({ length: count }, (_, index) => `${prefix}${index + 1}`);

beforeEach(() => {
  get.mockReset();
  get.mockImplementation(async (url: string) => {
    const [path, query] = url.split("?");
    const params = new URLSearchParams(query);
    const all = LISTS[path.includes("/school/") ? "school" : "college"];
    const perPage = Number(params.get("perPage"));
    const lastPage = Math.max(Math.ceil(all.length / perPage), 1);
    const page = Math.min(Number(params.get("pageIndex")), lastPage);
    return {
      response: {
        data: all
          .slice((page - 1) * perPage, page * perPage)
          .map((id) => ({ id })),
        pagination: { count: all.length },
      },
    };
  });
});

async function allPages(perPage: number) {
  const ids: string[] = [];
  const { total } = await searchCampuses({ search: "", pageIndex: 1, perPage });
  for (let page = 1; page <= Math.ceil(total / perPage); page++) {
    const { data } = await searchCampuses({
      search: "",
      pageIndex: page,
      perPage,
    });
    ids.push(...data.map((item) => item.id));
  }
  return { ids, total };
}

describe("searchCampuses", () => {
  it.each([
    [7, 9],
    [8, 4],
    [0, 5],
    [5, 0],
    [3, 1],
  ])("pages through %i colleges, then %i schools, once each", async (colleges, schools) => {
    LISTS.college = names("c", colleges);
    LISTS.school = names("s", schools);
    const { ids, total } = await allPages(4);
    expect(total).toBe(colleges + schools);
    expect(ids).toEqual([...LISTS.college, ...LISTS.school]);
  });

  it("asks only for schools when that type is chosen", async () => {
    LISTS.college = names("c", 3);
    LISTS.school = names("s", 2);
    const { data, total } = await searchCampuses({
      search: "",
      searchType: "school",
    });
    expect(total).toBe(2);
    expect(data.every((item) => item.isSchool)).toBe(true);
    expect(get).toHaveBeenCalledTimes(1);
  });
});
