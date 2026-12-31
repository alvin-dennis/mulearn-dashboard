import type { Metadata } from "next";
import { HomePage } from "@/features/home";

export const metadata: Metadata = {
  title: "Home",
  description: "Your µLearn dashboard",
};

export default function DashboardPage() {
  return <HomePage />;
}
