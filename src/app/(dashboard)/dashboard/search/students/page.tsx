import type { Metadata } from "next";
import { StudentsSearchClient } from "@/features/search";

export const metadata: Metadata = {
  title: "Search",
  description: "Search and discover students.",
};

export default function StudentsSearchPage() {
  return <StudentsSearchClient />;
}
