"use client";

/**
 * DashboardOverlays
 *
 * 📍 src/components/dashboard/dashboard-overlays.tsx
 *
 * Shows the What's New popup, but never to an account under a week old.
 */

import { useMemo, useState } from "react";
import { useUserInfo } from "@/features/auth/hooks/use-session";
import { isNewAccount, type WhatsNewRelease } from "@/lib/whats-new";
import { WhatsNewPopup } from "./whats-new-popup";

interface DashboardOverlaysProps {
  /** The release to announce, or null when there is nothing to show. */
  release: WhatsNewRelease | null;
  onWhatsNewSeen: (version: string) => Promise<void>;
}

export function DashboardOverlays({
  release,
  onWhatsNewSeen,
}: DashboardOverlaysProps) {
  const { data: user } = useUserInfo();
  // Memoised so the popup can't appear mid-session when the 7 days run out.
  const isNew = useMemo(() => isNewAccount(user?.joined), [user?.joined]);
  // Opening the popup saves it as seen, which re-renders the layout without a
  // release. Keeping the first one stops that from closing the popup.
  const [announced] = useState(release);

  if (!announced || !user || isNew) return null;

  return <WhatsNewPopup release={announced} onSeen={onWhatsNewSeen} />;
}
