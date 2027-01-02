"use server";

import { cookies } from "next/headers";

/** Holds the last version whose popup or dot this browser has seen. */
const COOKIE_NAME = "mulearn-whats-new";

export async function getSeenVersion(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE_NAME)?.value;
}

export async function markWhatsNewSeen(version: string) {
  (await cookies()).set(COOKIE_NAME, version, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}
