import type { Metadata } from "next";
import { MentorsSearchClient } from "@/features/search";

export const metadata: Metadata = {
  title: "Search",
  description: "Search and discover mentors.",
};

export default function MentorsSearchPage() {
  return <MentorsSearchClient />;
}
