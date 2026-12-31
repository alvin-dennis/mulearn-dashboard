"use client";

/**
 * DashboardOverlays
 *
 * 📍 src/components/dashboard/dashboard-overlays.tsx
 *
 * Shows the What's New popup, but never to an account under a week old: it has
 * no "old" to compare with.
 */

import { useMemo } from "react";
import { useUserInfo } from "@/features/auth/hooks/use-session";
import type { ChangelogEntry } from "@/lib/whats-new";
import { WhatsNewPopup } from "./whats-new-popup";

const NEW_ACCOUNT_MS = 7 * 24 * 60 * 60 * 1000;

/** An unreadable join date counts as an old account. */
function isNewAccount(joined: string | undefined): boolean {
  const joinedAt = Date.parse(joined ?? "");
  return !Number.isNaN(joinedAt) && Date.now() - joinedAt < NEW_ACCOUNT_MS;
}

interface DashboardOverlaysProps {
  entry: ChangelogEntry | null;
  whatsNewOpen: boolean;
  onWhatsNewSeen: (hash: string) => Promise<void>;
  onWhatsNewDismiss: (hash: string) => Promise<void>;
}

export function DashboardOverlays({
  entry,
  whatsNewOpen,
  onWhatsNewSeen,
  onWhatsNewDismiss,
}: DashboardOverlaysProps) {
  const { data: user } = useUserInfo();
  // Memoised so the popup can't appear mid-session when the 7 days run out.
  const isNew = useMemo(() => isNewAccount(user?.joined), [user?.joined]);

  if (!whatsNewOpen || !user || isNew) return null;

  return (
    <WhatsNewPopup
      entry={entry}
      isOpen
      onSeen={onWhatsNewSeen}
      onDismiss={onWhatsNewDismiss}
    />
  );
}
