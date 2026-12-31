import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

interface PersonAvatarProps {
  name: string;
  picture?: string | null;
  className?: string;
  /** Text size of the initials shown when there's no photo. */
  initialsClassName?: string;
}

/** Someone's photo, or their initials. */
export function PersonAvatar({
  name,
  picture,
  className = "size-9",
  initialsClassName = "text-xs",
}: PersonAvatarProps) {
  return (
    <Avatar className={className}>
      <AvatarImage src={picture ?? undefined} alt="" className="object-cover" />
      <AvatarFallback
        className={cn(
          "bg-brand-blue/10 font-bold text-brand-blue",
          initialsClassName,
        )}
      >
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}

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
      <PersonAvatar name={name} picture={picture} />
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
