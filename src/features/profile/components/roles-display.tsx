/**
 * Roles Display Component
 *
 * 📍 src/features/profile/components/roles-display.tsx
 *
 * Shows user's roles/positions.
 */

import { Badge } from "@/components/ui/badge";
import { chipColor } from "@/lib/chip-colors";
import { cn } from "@/lib/utils";

interface RolesDisplayProps {
  roles: string[];
}

export function RolesDisplay({ roles }: RolesDisplayProps) {
  if (!roles || roles.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <h2 className="text-base font-semibold text-foreground">Roles</h2>
      <ul className="flex flex-wrap gap-2">
        {roles.map((role, index) => (
          // Coloured by position, so neighbours never share a colour.
          <li key={role}>
            <Badge
              variant="secondary"
              className={cn("border-transparent", chipColor(index))}
            >
              {role}
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}
