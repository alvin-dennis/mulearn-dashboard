/**
 * Profile Layout Component
 *
 * 📍 src/features/profile/components/profile-layout.tsx
 *
 * The cover on top, with the identity card rising over it on the left and the
 * stats and tabs beside it. Phones stack them: identity, content, then aside.
 */

import type { ReactNode } from "react";

interface ProfileLayoutProps {
  cover: ReactNode;
  identity: ReactNode;
  /** Settings and actions. Left out for visitors. */
  aside?: ReactNode;
  children: ReactNode;
}

export function ProfileLayout({
  cover,
  identity,
  aside,
  children,
}: ProfileLayoutProps) {
  return (
    <div className="w-full">
      {cover}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[18.75rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-5 lg:pl-5">
        <div className="relative z-10 -mt-12 min-w-0 lg:-mt-23">{identity}</div>
        <div className="flex min-w-0 flex-col gap-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pt-5">
          {children}
        </div>
        {aside && <div className="min-w-0 lg:col-start-1">{aside}</div>}
      </div>
    </div>
  );
}
