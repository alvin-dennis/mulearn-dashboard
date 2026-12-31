"use client";

import Image, { type ImageProps } from "next/image";
import { type ReactNode, useState } from "react";

import { classifyImageSource } from "@/lib/image-hosts";

interface RemoteImageProps extends Omit<ImageProps, "src"> {
  src: string | null | undefined;
  /** Shown when there is no address, it is malformed, or it fails to load. */
  fallback?: ReactNode;
}

/**
 * `next/image` for addresses that come from the API or a person. `next/image`
 * throws during render for hosts missing from `next.config.ts`, which takes the
 * whole page down; this renders those directly and falls back on failure.
 */
export function RemoteImage({
  src,
  alt,
  fallback = null,
  unoptimized,
  onError,
  ...props
}: RemoteImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) return fallback;
  const kind = classifyImageSource(src);
  if (kind === "invalid") return fallback;

  return (
    <Image
      {...props}
      src={src}
      alt={alt}
      unoptimized={unoptimized || kind === "direct"}
      onError={(event) => {
        setFailedSrc(src);
        onError?.(event);
      }}
    />
  );
}
