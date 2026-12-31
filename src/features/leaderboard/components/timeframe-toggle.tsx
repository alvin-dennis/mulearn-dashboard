import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { GeneralToggleProps, TimeFrame } from "@/features/leaderboard";

export function TimeFrameToggle({
  selected,
  onChange,
}: GeneralToggleProps<TimeFrame>) {
  return (
    <Select
      value={selected}
      onValueChange={(value) => onChange(value as TimeFrame)}
    >
      <SelectTrigger
        aria-label="Time period"
        className="shrink-0 rounded-full px-4 data-[size=default]:h-10"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="monthly">Monthly</SelectItem>
        <SelectItem value="overall">Overall</SelectItem>
      </SelectContent>
    </Select>
  );
}
