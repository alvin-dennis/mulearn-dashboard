/**
 * The four clusters are the only card colours, and each keeps the same one
 * on every page. Anything else stays neutral.
 */

export interface ClusterStyle {
  label: string;
  /** Tinted chip or icon tile, with readable text in the cluster colour. */
  chipClass: string;
  dotClass: string;
}

// The .ig-cat-* text is the plain hue in light mode, too pale to read on its
// own tint. A lower --chip-hue mixes in more of the foreground colour.
const READABLE = "[--chip-hue:60%] dark:[--chip-hue:45%]";

const CLUSTERS: Record<string, ClusterStyle> = {
  coder: {
    label: "Coder",
    chipClass: `ig-cat-coder ${READABLE}`,
    dotClass: "bg-chart-2",
  },
  maker: {
    label: "Maker",
    chipClass: `ig-cat-maker ${READABLE}`,
    dotClass: "bg-chart-3",
  },
  creative: {
    label: "Creative",
    chipClass: `ig-cat-creative ${READABLE}`,
    dotClass: "bg-warning",
  },
  manager: {
    label: "Manager",
    chipClass: `ig-cat-manager ${READABLE}`,
    dotClass: "bg-chart-1",
  },
};

export const CLUSTER_KEYS = Object.keys(CLUSTERS);

/** The cluster's style, or null when the value isn't one of the four. */
export function getClusterStyle(cluster?: string | null): ClusterStyle | null {
  return CLUSTERS[cluster?.trim().toLowerCase() ?? ""] ?? null;
}
