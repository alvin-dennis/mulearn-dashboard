/**
 * Shared Feature
 *
 * 📍 src/features/shared/index.ts
 *
 * Pieces that more than one feature uses. Import from here, and never import
 * another feature in this folder.
 */

export { CardPager, useCardPages } from "./components/card-pager";
export { ChartCard } from "./components/chart-card";
export { KarmaBadge } from "./components/karma-badge";
export { LevelBadge } from "./components/level-badge";
export { PersonAvatar, PersonCell } from "./components/person-cell";
export { RegionDashboard } from "./components/region-dashboard";
export {
  type ListState,
  RANK_SORT,
  useListState,
} from "./hooks/use-list-state";
export type {
  RegionCollege,
  RegionDetails,
  RegionLevel,
  RegionList,
  RegionQuery,
  RegionStudent,
} from "./types/region.types";
