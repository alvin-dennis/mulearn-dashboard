import type { Metadata } from "next";
import { Suspense } from "react";
import { ConnectDiscordClient } from "./connect-discord-client";
import { ConnectDiscordSkeleton } from "./connect-discord-skeleton";

export const metadata: Metadata = {
  title: "Connect Discord",
  description: "Connect your µLearn account to Discord to join the community.",
};

export default function ConnectDiscordPage() {
  return (
    <Suspense fallback={<ConnectDiscordSkeleton />}>
      <ConnectDiscordClient />
    </Suspense>
  );
}
