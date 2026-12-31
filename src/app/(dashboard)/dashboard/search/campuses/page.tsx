import type { Metadata } from "next";
import { CampusesSearchClient } from "@/features/search";

export const metadata: Metadata = {
  title: "Search",
  description: "Search and discover campuses.",
};

export default function CampusesSearchPage() {
  return <CampusesSearchClient />;
}
