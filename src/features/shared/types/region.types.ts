import type { ListState } from "../hooks/use-list-state";

export interface RegionStudent {
  full_name: string;
  muid: string;
  karma: number | null;
  rank: number | null;
  level: string | null;
}

export interface RegionCollege {
  id: string;
  title: string;
  code: string;
  level: number | null;
  lead: string | null;
  /** Missing when the API leaves it out. */
  lead_number?: string | null;
}

export interface RegionLevel {
  level_order: number;
  students_count: number;
}

export interface RegionDetails {
  name: string;
  lead: string | null;
  rank: number | null;
  karma: number | null;
  totalMembers: number;
  activeMembers: number;
}

/** The parts of a query the screen needs. */
export interface RegionQuery<T> {
  data?: T;
  isLoading: boolean;
  error: unknown;
  refetch: () => unknown;
}

export interface RegionList<T> {
  query: RegionQuery<{
    data: T[];
    pagination?: { count?: number; totalPages?: number };
  }>;
  state: ListState;
  onExport: () => unknown;
  isExporting: boolean;
}
