"use client";

import Link from "next/link";
import { useRef } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { RegionCollege } from "../types/region.types";
import { LevelBadge } from "./level-badge";

export async function copyNumber(number: string) {
  try {
    await navigator.clipboard.writeText(number);
    toast.success("Number copied");
  } catch {
    toast.error("Couldn't copy the number");
  }
}

interface CollegeSheetProps {
  /** The college to show, or null when closed. */
  college: RegionCollege | null;
  onClose: () => void;
}

export function CollegeSheet({ college, onClose }: CollegeSheetProps) {
  // Keeps the details on screen while the panel slides away.
  const lastCollege = useRef(college);
  if (college) lastCollege.current = college;
  const shown = college ?? lastCollege.current;
  const number = shown?.lead_number;

  return (
    <Sheet open={college !== null} onOpenChange={(open) => !open && onClose()}>
      {shown && (
        <SheetContent className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="font-display text-xl font-bold wrap-anywhere">
              {shown.title}
            </SheetTitle>
            <SheetDescription>College details</SheetDescription>
          </SheetHeader>

          <dl className="grid grid-cols-2 gap-4 px-4 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Campus Code</dt>
              <dd className="mt-0.5 font-semibold wrap-anywhere">
                {shown.code}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Level</dt>
              <dd className="mt-0.5 font-semibold">
                {shown.level == null ? (
                  "-"
                ) : (
                  <LevelBadge level={`Level ${shown.level}`} />
                )}
              </dd>
            </div>
            {number && (
              <div>
                <dt className="text-xs text-muted-foreground">Lead Number</dt>
                <dd className="mt-0.5 font-semibold">
                  <a
                    href={`tel:${number}`}
                    className="text-brand-blue hover:underline"
                  >
                    {number}
                  </a>
                </dd>
              </div>
            )}
          </dl>

          <div className="flex items-center gap-4 px-4">
            <Avatar className="size-16">
              <AvatarFallback className="bg-brand-blue/10 text-xl font-bold text-brand-blue">
                {shown.lead?.charAt(0).toUpperCase() ?? "?"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="font-display text-xl font-bold wrap-anywhere">
                {shown.lead ?? "Not assigned"}
              </p>
              <p className="text-sm text-muted-foreground">Campus Lead</p>
            </div>
          </div>

          <SheetFooter>
            <Button asChild>
              <Link href={`/dashboard/campus/${shown.id}`} prefetch={false}>
                Open campus page
              </Link>
            </Button>
            {number && (
              <Button variant="outline" onClick={() => copyNumber(number)}>
                Copy number
              </Button>
            )}
          </SheetFooter>
        </SheetContent>
      )}
    </Sheet>
  );
}
