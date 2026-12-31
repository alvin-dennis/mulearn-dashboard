import type { Metadata } from "next";
import { MuversePageClient } from "./muverse-client";

export const metadata: Metadata = {
  title: "µVerse",
  description: "Explore the µVerse.",
};

export default function MuversePage() {
  return <MuversePageClient />;
}
