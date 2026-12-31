"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";
import { Toaster as Sonner, toast, useSonner } from "sonner";

/** Toasts that follow the app's theme, with repeats merged into one. */
export function Toaster() {
  const { resolvedTheme } = useTheme();
  const { toasts } = useSonner();

  // Newest first: several requests failing the same way should read as one
  // message, so older copies of the same text are closed.
  useEffect(() => {
    const seen = new Set<string>();
    for (const item of toasts) {
      if (typeof item.title !== "string") continue;
      const key = `${item.type}:${item.title}`;
      if (seen.has(key)) toast.dismiss(item.id);
      else seen.add(key);
    }
  }, [toasts]);

  return (
    <Sonner
      richColors
      position="top-right"
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      closeButton
    />
  );
}
