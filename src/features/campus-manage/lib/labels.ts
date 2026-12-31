/** "web_dev" → "Web Dev". */
export const formatClusterLabel = (label: string) =>
  label
    .replace(/[_-]+/g, " ")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

/** Rows per page of the campus lists, as the API sends them. */
export const PAGE_SIZE = 10;
