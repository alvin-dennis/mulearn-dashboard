import { apiClient } from "@/api";
import { endpoints } from "@/api/endpoints";
import {
  type CampusSearchItem,
  campusSearchResponseSchema,
  type SearchType,
  type UserSearchData,
  userSearchResponseSchema,
} from "../schemas";

interface SearchParams {
  search: string;
  pageIndex?: number;
  perPage?: number;
}

interface CampusSearchParams extends SearchParams {
  searchType?: SearchType;
  zoneId?: string;
  stateId?: string;
  countryId?: string;
  affiliationId?: string;
  sortBy?: string;
}

export async function searchUsers(
  params: SearchParams,
): Promise<UserSearchData> {
  const searchParams = new URLSearchParams({
    search: params.search,
    pageIndex: String(params.pageIndex ?? 1),
    perPage: String(params.perPage ?? 30),
  });

  const response = await apiClient.get(
    `/api/v1/dashboard/user/search/?${searchParams}`,
    userSearchResponseSchema,
  );

  return response.response;
}

export async function searchMentors(
  params: SearchParams,
): Promise<UserSearchData> {
  const searchParams = new URLSearchParams({
    search: params.search,
    role: "mentor",
    pageIndex: String(params.pageIndex ?? 1),
    perPage: String(params.perPage ?? 30),
  });

  const response = await apiClient.get(
    `/api/v1/dashboard/user/search/?${searchParams}`,
    userSearchResponseSchema,
  );

  return response.response;
}

interface CampusPage {
  data: CampusSearchItem[];
  /** How many places match, across every page. */
  total: number;
}

async function searchInstitutes(
  kind: "college" | "school",
  params: CampusSearchParams,
  pageIndex: number,
  perPage: number,
): Promise<CampusPage> {
  const searchParams = new URLSearchParams({
    search: params.search,
    pageIndex: String(pageIndex),
    perPage: String(perPage),
  });
  if (params.zoneId) searchParams.set("zone_id", params.zoneId);
  if (params.stateId) searchParams.set("state_id", params.stateId);
  if (params.countryId) searchParams.set("country_id", params.countryId);
  if (params.affiliationId)
    searchParams.set("affiliation_id", params.affiliationId);
  if (params.sortBy) searchParams.set("sortBy", params.sortBy);

  const isSchool = kind === "school";
  const { response } = await apiClient.get(
    `${isSchool ? endpoints.search.schools : endpoints.search.colleges}?${searchParams}`,
    campusSearchResponseSchema,
  );
  return {
    data: response.data.map((item) => ({ ...item, isSchool })),
    total: response.pagination.count ?? response.data.length,
  };
}

/**
 * One page of colleges, schools or both. The API keeps the two in separate
 * lists, so with no type chosen the schools continue where the colleges end.
 */
export async function searchCampuses(
  params: CampusSearchParams,
): Promise<CampusPage> {
  const { searchType, pageIndex = 1, perPage = 30 } = params;
  if (searchType === "college" || searchType === "school") {
    return searchInstitutes(searchType, params, pageIndex, perPage);
  }

  const [colleges, firstSchools] = await Promise.all([
    searchInstitutes("college", params, pageIndex, perPage),
    searchInstitutes("school", params, 1, perPage),
  ]);
  const total = colleges.total + firstSchools.total;

  const start = (pageIndex - 1) * perPage;
  // Past its end the API repeats the last page, so don't use those rows.
  const collegeRows = start < colleges.total ? colleges.data : [];
  const needed = perPage - collegeRows.length;
  const schoolStart = Math.max(start - colleges.total, 0);
  if (needed === 0 || schoolStart >= firstSchools.total) {
    return { data: collegeRows, total };
  }

  // The rows needed can straddle two of the API's school pages.
  const firstPage = Math.floor(schoolStart / perPage) + 1;
  const schoolPages = await Promise.all(
    [firstPage, firstPage + 1]
      .filter((page) => (page - 1) * perPage < firstSchools.total)
      .map((page) =>
        page === 1
          ? firstSchools
          : searchInstitutes("school", params, page, perPage),
      ),
  );
  const offset = schoolStart - (firstPage - 1) * perPage;
  const schoolRows = schoolPages
    .flatMap((page) => page.data)
    .slice(offset, offset + needed);
  return { data: [...collegeRows, ...schoolRows], total };
}
