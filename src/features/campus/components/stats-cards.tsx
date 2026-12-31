import { Activity, Trophy, Users, Zap } from "lucide-react";
import { StatIcon, StatPanel } from "@/components/ui/stat-panel";
import type { CampusInfo } from "../types";

export const StatsCards = ({ info }: { info: CampusInfo }) => (
  <StatPanel
    label="Campus in numbers"
    stats={[
      {
        label: "Total Karma",
        value: info.total_karma.toLocaleString(),
        detail: "accumulated over time",
        visual: <StatIcon icon={Zap} />,
      },
      {
        label: "Rank",
        value: `#${info.rank}`,
        detail: "among all campuses",
        visual: <StatIcon icon={Trophy} />,
      },
      {
        label: "Total Members",
        value: info.total_members.toLocaleString(),
        detail: "registered on µLearn",
        visual: <StatIcon icon={Users} />,
      },
      {
        label: "Active Members",
        value: info.active_members.toLocaleString(),
        detail: "active in last 30 days",
        visual: <StatIcon icon={Activity} />,
      },
    ]}
  />
);
