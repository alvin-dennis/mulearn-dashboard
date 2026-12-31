"use client";

import { chipColor } from "@/lib/chip-colors";
import { cn } from "@/lib/utils";
import type { OfficeHoursItem } from "../schemas";
import { ContentDetailDialog } from "./content-detail-dialog";

interface Props {
  item: OfficeHoursItem | null;
  onClose: () => void;
}

export function OfficeHoursDetailDialog({ item, onClose }: Props) {
  if (!item) return null;

  return (
    <ContentDetailDialog
      title={item.title}
      programme="Office Hours"
      date={item.date}
      time={item.time}
      status={item.status}
      imageSrc={item.poster_thumbnail}
      fields={[
        { label: "Performer", value: item.performer },
        { label: "Designation", value: item.designation },
        {
          label: "Interest Groups",
          value: item.interest_groups.length > 0 && (
            <span className="flex flex-wrap gap-1">
              {item.interest_groups.map((ig) => (
                <span
                  key={ig}
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                    chipColor(ig),
                  )}
                >
                  {ig}
                </span>
              ))}
            </span>
          ),
        },
      ]}
      description={item.description}
      link={item.link}
      linkLabel="Meeting Link"
      actionLabel="Join session"
      onClose={onClose}
    />
  );
}
