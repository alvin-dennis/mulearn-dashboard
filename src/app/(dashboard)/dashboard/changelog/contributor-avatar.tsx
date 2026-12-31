import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { ChangelogLink } from "@/lib/changelog";

/** A contributor's GitHub photo. `label` is "@name", `href` their profile. */
export function ContributorAvatar({
  contributor,
  className,
}: {
  contributor: ChangelogLink;
  className?: string;
}) {
  return (
    <Avatar className={className}>
      <AvatarImage src={`${contributor.href}.png?size=56`} alt="" />
      <AvatarFallback className="bg-brand-blue/10 text-xs font-bold text-brand-blue">
        {contributor.label.charAt(1).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );
}
