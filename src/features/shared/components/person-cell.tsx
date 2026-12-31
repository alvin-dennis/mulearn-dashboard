import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

interface PersonCellProps {
  name: string;
  muid: string;
  picture?: string | null;
}

/** Photo, name and muid, linked to the profile. */
export function PersonCell({ name, muid, picture }: PersonCellProps) {
  return (
    <Link
      href={`/profile/${muid}`}
      prefetch={false}
      className="group flex w-fit items-center gap-3 rounded-full pr-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Avatar className="size-9">
        <AvatarImage
          src={picture ?? undefined}
          alt=""
          className="object-cover"
        />
        <AvatarFallback className="bg-brand-blue/10 text-xs font-bold text-brand-blue">
          {getInitials(name)}
        </AvatarFallback>
      </Avatar>
      <span className="min-w-0">
        <span className="block font-semibold text-foreground wrap-anywhere group-hover:text-brand-blue">
          {name}
        </span>
        <span className="block text-xs text-muted-foreground wrap-anywhere">
          {muid}
        </span>
      </span>
    </Link>
  );
}
