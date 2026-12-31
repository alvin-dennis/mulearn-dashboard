import { notFound } from "next/navigation";

/**
 * Any /dashboard address without a page of its own. Without this route Next
 * renders the root 404, which has no sidebar or top bar.
 */
export default function MissingDashboardPage() {
  notFound();
}
