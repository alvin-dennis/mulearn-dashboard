"use client";

import { type ComponentProps, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface PasswordInputProps
  extends Omit<ComponentProps<typeof Input>, "type"> {
  /** What the Show button reveals, e.g. "current password". */
  fieldName: string;
}

/** A password field with a named Show/Hide button. Works inside FormControl. */
export function PasswordInput({
  fieldName,
  className,
  ...props
}: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        {...props}
        type={isVisible ? "text" : "password"}
        className={cn("pr-18", className)}
      />
      <Button
        type="button"
        variant="plain"
        size="sm"
        aria-label={`${isVisible ? "Hide" : "Show"} ${fieldName}`}
        onClick={() => setIsVisible((current) => !current)}
        className="absolute right-1 top-1/2 -translate-y-1/2 text-brand-blue"
      >
        {isVisible ? "Hide" : "Show"}
      </Button>
    </div>
  );
}
