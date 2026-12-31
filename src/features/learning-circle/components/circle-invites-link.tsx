/**
 * Circle Invites Link
 *
 * 📍 src/features/learning-circle/components/circle-invites-link.tsx
 *
 * Link to the user's circle invites, with how many need an answer.
 */

"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useActiveInvites } from "../hooks";

export function CircleInvitesLink() {
  const { activeInvitesCount } = useActiveInvites();

  return (
    <Button variant="outline" asChild>
      <Link href="/dashboard/learning-circle/invites">
        Invites ({activeInvitesCount})
      </Link>
    </Button>
  );
}
