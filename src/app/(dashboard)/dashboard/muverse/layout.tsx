import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "µVerse",
  description:
    "A whole new dimension of the µLearn experience is being crafted. µVerse is coming soon.",
};

export default function MuverseLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
