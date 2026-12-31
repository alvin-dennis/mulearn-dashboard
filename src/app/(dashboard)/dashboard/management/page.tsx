import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { hasAnyRole } from "@/lib/auth/permissions";
import { hasCapability, requireAuth } from "@/lib/auth/server";
import { getVisibleManagementItems } from "@/lib/management-items";
import {
  type ManagementSection,
  SECTIONS_BY_MODULE,
} from "@/lib/management-sections";
import { ManagementRow } from "./management-list";
import { type ManagementEntry, ManagementSearch } from "./management-search";

export const metadata: Metadata = {
  title: "Management",
  description:
    "Manage users, organizations, community settings, and system configurations.",
};

// Search only earns its space once there are enough modules to hunt through.
const SEARCH_MIN_MODULES = 3;

export default async function ManagementPage() {
  const user = await requireAuth();

  const visibleItems = getVisibleManagementItems(user.roles, (capability) =>
    hasCapability(user, capability),
  );

  if (visibleItems.length === 0) {
    redirect("/dashboard?unauthorized=true");
  }

  const entries: ManagementEntry[] = visibleItems.map((item) => ({
    id: `module:${item.path}`,
    kind: "module",
    title: item.title,
    description: item.description,
    href: item.path,
    node: (
      <ManagementRow
        item={{
          title: item.title,
          description: item.description,
          href: item.path,
          icon: item.icon,
          iconBg: item.color,
        }}
      />
    ),
  }));

  // A page can be listed under more than one module (e.g. Task Verification):
  // show it once, naming every module it belongs to. Each section applies its
  // own role rule, the same one its module page uses.
  const sections = new Map<
    string,
    { section: ManagementSection; modules: string[] }
  >();
  for (const item of visibleItems) {
    for (const section of SECTIONS_BY_MODULE[item.path] ?? []) {
      if (!hasAnyRole(user.roles, section.roles)) continue;
      const existing = sections.get(section.href);
      if (existing) existing.modules.push(item.title);
      else sections.set(section.href, { section, modules: [item.title] });
    }
  }
  for (const { section, modules } of sections.values()) {
    entries.push({
      id: `section:${section.href}`,
      kind: "section",
      title: section.title,
      description: section.description,
      href: section.href,
      node: <ManagementRow item={section} note={`in ${modules.join(" · ")}`} />,
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Management</h1>
        <p className="text-muted-foreground">
          Manage users, organizations, community settings, and system
          configurations.
        </p>
      </div>
      <ManagementSearch
        entries={entries}
        searchable={visibleItems.length >= SEARCH_MIN_MODULES}
      />
    </div>
  );
}
