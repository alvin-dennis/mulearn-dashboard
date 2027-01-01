import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();

  return (
    <Button
      variant="link"
      size="icon"
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
      className={cn("h-9 w-9 rounded-full hover:bg-muted", className)}
    >
      <Sun className="h-[1.2rem] w-[1.2rem] scale-0 -rotate-90 transition-all dark:scale-100 dark:rotate-0" />
      <Moon className="absolute h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:rotate-90" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}

/** Dark mode row for a dropdown menu. The whole row flips the switch. */
export function ThemeMenuItem({ className }: { className?: string }) {
  // The theme on screen, so the switch is also right when following the system.
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <DropdownMenuItem
      role="menuitemcheckbox"
      aria-checked={isDark}
      onSelect={(event) => {
        // Keep the menu open, so the switch can be seen moving.
        event.preventDefault();
        setTheme(isDark ? "light" : "dark");
      }}
      className={className}
    >
      <span className="relative mr-2 size-4 shrink-0" aria-hidden="true">
        <Sun className="absolute inset-0 transition-all duration-300 dark:scale-0 dark:rotate-90 dark:opacity-0" />
        <Moon className="absolute inset-0 scale-0 -rotate-90 opacity-0 transition-all duration-300 dark:scale-100 dark:rotate-0 dark:opacity-100" />
      </span>
      Dark mode
      {/* Only shows the state: the row itself is the control. */}
      <Switch
        checked={isDark}
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none ml-auto duration-300 *:data-[slot=switch-thumb]:duration-300"
      />
    </DropdownMenuItem>
  );
}
