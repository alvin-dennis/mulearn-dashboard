import { Building2, Trophy, Users } from "lucide-react";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";

/** The board's tabs. Must be inside `Tabs`, which holds the selection. */
export function CategorySelector() {
  return (
    <TabsList aria-label="Leaderboard">
      <TabsTrigger value="students">
        <Users aria-hidden="true" />
        Students
      </TabsTrigger>
      <TabsTrigger value="campus">
        <Building2 aria-hidden="true" />
        Campus
      </TabsTrigger>
      <TabsTrigger value="campus-score">
        <Trophy aria-hidden="true" />
        Campus Score
      </TabsTrigger>
    </TabsList>
  );
}
