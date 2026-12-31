export type TimeFrame = "monthly" | "overall";
/** The two karma boards share one view; Campus Score has its own. */
export type KarmaCategory = "students" | "campus";
export type Category = KarmaCategory | "campus-score";

export interface LeaderboardEntry {
  id: string;
  rank: number;
  name: string;
  /** Under the name: a learner's muid or a campus code. */
  detail?: string;
  profile_pic?: string;
  karma: number;
  link?: string;
}

export type LeaderboardData = {
  [key in KarmaCategory]: LeaderboardEntry[];
};

export interface PodiumProps {
  entries: LeaderboardEntry[];
  /** Off for campuses, which have no photo. */
  showAvatar?: boolean;
  /** What `karma` counts on this board. */
  unit?: "karma" | "score";
}

export interface LeaderboardCardProps {
  entry: LeaderboardEntry;
  /** Off for campuses, which have no photo. */
  showAvatar?: boolean;
}

export interface GeneralToggleProps<TimeFrame> {
  selected: TimeFrame;
  onChange: (timeframe: TimeFrame) => void;
}
