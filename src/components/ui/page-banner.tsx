/**
 * Page Banner
 *
 * 📍 src/components/ui/page-banner.tsx
 *
 * Pale blue page heading with an illustration on a soft glow. The artwork sits
 * on the right, and under the text on phones.
 */

import { Sparkle } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";

interface PageBannerProps {
  title: ReactNode;
  description?: ReactNode;
  /** A 500×500 file, used on this page only. */
  illustration: string;
  /** Buttons under the text. */
  children?: ReactNode;
}

export function PageBanner({
  title,
  description,
  illustration,
  children,
}: PageBannerProps) {
  return (
    <header className="relative flex flex-col gap-2 overflow-hidden rounded-3xl bg-brand-blue/5 bg-[radial-gradient(circle_at_78%_60%,color-mix(in_oklab,var(--brand-blue)_35%,transparent),transparent_45%)] p-5 md:flex-row md:items-center md:justify-between md:gap-6 md:px-7 md:py-0">
      <div className="min-w-0 flex-1 space-y-3 md:py-6">
        <h1 className="font-display text-3xl font-bold text-foreground wrap-anywhere sm:text-4xl">
          {title}
        </h1>
        {description && (
          <div className="max-w-xl text-sm text-muted-foreground">
            {description}
          </div>
        )}
        {children && <div className="flex flex-wrap gap-2">{children}</div>}
      </div>
      <div className="relative shrink-0 self-end md:mr-6 md:self-center">
        <Sparkle
          aria-hidden="true"
          className="absolute top-6 -left-10 size-5 fill-foreground text-foreground"
        />
        <Sparkle
          aria-hidden="true"
          className="absolute top-3 -right-4 size-7 fill-foreground text-foreground"
        />
        <Image
          src={illustration}
          alt=""
          width={500}
          height={500}
          className="h-auto w-36 md:w-44"
        />
      </div>
    </header>
  );
}
