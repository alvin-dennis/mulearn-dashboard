import type { Metadata } from "next";
import { WeeklyTwitchesViewer } from "@/features/weekly-twitches";

export const metadata: Metadata = {
  title: "Weekly Twitches",
  description:
    "Office Hours, Salt Mango Tree, Inspiration Station Radio, and Grab Your Superpowers.",
};

interface PageProps {
  searchParams: Promise<{ tab?: string | string[] }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { tab } = await searchParams;
  return (
    <WeeklyTwitchesViewer
      initialTab={typeof tab === "string" ? tab : undefined}
    />
  );
}
