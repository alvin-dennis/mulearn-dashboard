"use client";

import { zoneLabel } from "../lib/zones";
import type { CampusContentItem, CampusContentType } from "../schemas";
import { ContentDetailDialog } from "./content-detail-dialog";

const TITLES: Record<CampusContentType, string> = {
  smt: "Salt Mango Tree",
  isr: "Inspiration Station Radio",
};

interface Props {
  item: CampusContentItem | null;
  contentType: CampusContentType;
  onClose: () => void;
}

export function CampusContentDetailDialog({
  item,
  contentType,
  onClose,
}: Props) {
  if (!item) return null;

  return (
    <ContentDetailDialog
      title={item.topic}
      programme={TITLES[contentType]}
      date={item.date}
      time={item.time}
      status={item.status}
      fields={[
        { label: "Campus", value: item.campus },
        { label: "Zone", value: zoneLabel(item.zone) },
      ]}
      description={item.description}
      link={item.link}
      linkLabel="Streaming Link"
      actionLabel="Open streaming link"
      onClose={onClose}
    />
  );
}
