"use client";

import type { GysItem } from "../schemas";
import { ContentDetailDialog } from "./content-detail-dialog";

interface Props {
  item: GysItem | null;
  onClose: () => void;
}

export function GysDetailDialog({ item, onClose }: Props) {
  if (!item) return null;

  return (
    <ContentDetailDialog
      title={item.title}
      programme="Grab Your Superpowers"
      date={item.date}
      time={item.time}
      status={item.status}
      fields={[
        { label: "Performer", value: item.performer },
        { label: "Designation", value: item.designation },
        { label: "Campus", value: item.campus },
      ]}
      description={item.description}
      link={item.link}
      linkLabel="Meeting Link"
      actionLabel="Join session"
      onClose={onClose}
    />
  );
}
