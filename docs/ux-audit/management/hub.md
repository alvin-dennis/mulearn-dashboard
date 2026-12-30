# Management

| | |
|---|---|
| **Route** | `/dashboard/management` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 7 medium, 2 low |

Its search is the best way around 40 admin pages. Every section then opens another page of cards.

**Keep:** The search, which finds sub-pages too.

**What makes this page its own:** Search first, then what's waiting today, then every tool. Admins never hunt through ten cards again.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Management, laptop](../assets/existing/code_management_hub.webp)

**Phone**

![Existing: Management, phone](../assets/existing/code_management_hub-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Management](../assets/proposed/management_hub.light.webp)

### Dark theme

![Proposed, dark: Management](../assets/proposed/management_hub.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No match | No tools match | Try a shorter word, like "karma". | Clear search |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Reaching a tool takes three clicks: hub, sub-hub, page. | [`management-sections.ts:67`](../../../src/lib/management-sections.ts#L67) | List sub-pages under each section here. |
| 2 | Medium | Nothing shows where work is waiting. | [`page.tsx`](../../../src/app/%28dashboard%29/dashboard/management/page.tsx) | Pending counts beside the verification links, from the existing lists. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | Medium | **Same destination listed under several modules and names** (MGT-HUB-01). Section de-duplication is by `href` ([`page.tsx:118-127`](../../../src/app/%28dashboard%29/dashboard/management/page.tsx#L118)). The unified Role Verification page has three different hrefs: "Role Verification" in Verification Portal → `/role-verification` ([`management-sections.ts:100-108`](../../../src/lib/management-sections.ts#L100)), "Role Verification" in User Management → `?tab=enabler` ([`management-sections.ts:89-96`](../../../src/lib/management-sections.ts#L89)), and "Organization Verification" in Organization Hub → `?tab=college` ([`management-sections.ts:257-264`](../../../src/lib/management-sections.ts#L257)). "Task Verification" is listed in both the Verification Portal and the Task Hub ([`management-sections.ts:118-125`](../../../src/lib/management-sections.ts#L118), [`management-sections.ts`](../../../src/lib/management-sections.ts)). | Keep verification only under **Verification Portal**: one "Role Verification" entry, plus one search alias per tab ("Mentor / Enabler / College / Company verification" → `verificationTabHref(tab)`) whose subtitle says "Role Verification › College tab". Remove the Role Verification entry from `USER_MANAGEMENT_ITEMS` and the Organization Verification entry from `ORG_ITEMS`. | File changed since; recheck when you fix it |
| 4 | Medium | **Hub duplicates sidebar items and mixes taxonomies** (MGT-HUB-02). "Problem Statements" and "Notifications" are hub modules ([`management-items.ts:81-90`](../../../src/lib/management-items.ts#L81), [`management-items.ts`](../../../src/lib/management-items.ts)) and also first-level sidebar items next to "Management" ([`nav-config.ts:562-581`](../../../src/lib/nav-config.ts#L562)). The modules are a mix of entity groups ("User Management", "Organization Hub"), workflow groups ("Verification Portal") and single destinations ("Homepage", which holds one page). | Use one taxonomy and make the hub the single source for the sidebar "Management" group. Proposed groups: **People** (Users, Roles, Interns), **Verification** (role/session/task queues), **Learning content** (Tasks, Achievements, Problem Statements), **Community** (Interest Groups, Channels, Discord, Locations), **Organizations** (orgs, departments, transfers, college levels), **Site & comms** (Homepage/Career Labs, Notifications), **System** (Features, Karma Vouchers, Error Log, Dynamic Types). Remove Problem Statements and Notifications from the sidebar for Admins, or remove them from the hub, but not keep both. | File changed since; recheck when you fix it |
| 5 | Medium | **Inconsistent module names and descriptions that don't match their contents** (MGT-HUB-03). Module names use four patterns: "… Hub" (Task Hub, Organization Hub), "… Portal", "Manage …" (Manage Achievements), and "… Settings / & Configurations". Descriptions promise pages that are elsewhere or named differently. Community Settings says "…channels, and Discord moderation" ([`management-items.ts:104`](../../../src/lib/management-items.ts#L104)) but its own subtitle says "…and integrations" ([`page.tsx:42-43`](../../../src/app/%28dashboard%29/dashboard/management/community/page.tsx#L42)). Organization Hub promises "verifications" ([`management-items.ts:95`](../../../src/lib/management-items.ts#L95)), but that card now opens Role Verification. User Management promises "role permissions" ([`management-items.ts:50`](../../../src/lib/management-items.ts#L50)), but Manage Roles has no permission editor. | Name every module with a plain noun phrase: "Users & Roles", "Verification", "Tasks", "Achievements", "Organizations", "Community", "System", "Homepage". Generate each description from the titles of the sections the user can see, e.g. `sections.map(s => s.title).join(", ")`, so it is always accurate. | The cited code is unchanged |
| 6 | Medium | **"Open Module" affordance only appears on mouse hover; no focus style** (MGT-HUB-04). The "Open Module →" footer is `opacity-0 … group-hover:opacity-100` ([`page.tsx:50-53`](../../../src/app/%28dashboard%29/dashboard/management/page.tsx#L50)). The card link has hover ring/shadow styles but no `focus-visible:` style ([`page.tsx:30-33`](../../../src/app/%28dashboard%29/dashboard/management/page.tsx#L30), [`page.tsx`](../../../src/app/%28dashboard%29/dashboard/management/page.tsx)). | Drop the hover-only footer (the whole card is a link), or show it permanently in `text-muted-foreground`. Add `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2` to both cards. | The cited code is unchanged |
| 7 | Medium | **Search can't find Homepage / Career Labs and doesn't announce results** (MGT-HUB-05). Searchable pages come from `SECTIONS_BY_MODULE` ([`management-sections.ts:346-356`](../../../src/lib/management-sections.ts#L346)). The Homepage module keeps its items in a local array ([`page.tsx:24-32`](../../../src/app/%28dashboard%29/dashboard/management/homepage/page.tsx#L24)), so "career" or "hiring" returns nothing. The result count isn't announced (no `aria-live`), and nothing shows which result Enter will open ([`management-search.tsx:83`](../../../src/app/%28dashboard%29/dashboard/management/management-search.tsx#L83), [`management-search.tsx`](../../../src/app/%28dashboard%29/dashboard/management/management-search.tsx)). | Move `HOMEPAGE_ITEMS` into `management-sections.ts` and register it in `SECTIONS_BY_MODULE`. Add `<p aria-live="polite" className="sr-only">{results.length} results</p>`. Highlight the first result card (`ring-2 ring-primary`) with a "↵ to open" hint. | File changed since; recheck when you fix it |
| 8 | Low | **Heading levels skip from h1 to h3** (MGT-HUB-06). Card titles are `h3` ([`page.tsx:44`](../../../src/app/%28dashboard%29/dashboard/management/page.tsx#L44), [`page.tsx`](../../../src/app/%28dashboard%29/dashboard/management/page.tsx)). The "Modules" `h2` only renders while searching ([`management-search.tsx:113-117`](../../../src/app/%28dashboard%29/dashboard/management/management-search.tsx#L113)). | Always render the "Modules" `h2` (`sr-only` when not searching), or make the card titles `h2`. | The cited code is unchanged |
| 9 | Low | **Module colours carry no meaning** (MGT-HUB-07). The icon tiles reuse chart tokens arbitrarily: `chart-1` twice, `chart-2` twice, `chart-3` twice, `chart-5` twice ([`management-items.ts:52-123`](../../../src/lib/management-items.ts#L52)). The sub-hub cards use status tokens (`warning`, `success`, `destructive`) decoratively ([`management-sections.ts:70-78`](../../../src/lib/management-sections.ts#L70), [`management-sections.ts`](../../../src/lib/management-sections.ts)), so Discord Moderation is "red" and Manage Users is "orange". | Use one neutral tile (`bg-muted text-foreground`) for every card. Keep `destructive` and `warning` for status only. | File changed since; recheck when you fix it |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 10 | Medium | **"User Management" card shown to Associates and Fellows leads to an "unauthorized" bounce** (MGT-HUB-B1). The card is visible to `USER_MANAGEMENT_HUB_ROLES` (Admin, Associate, Intern Lead, Fellow; [`management-items.ts:53`](../../../src/lib/management-items.ts#L53), [`roles.ts:127-132`](../../../src/lib/auth/roles.ts#L127)). Every section inside needs Admin or Intern Lead ([`management-sections.ts:64-97`](../../../src/lib/management-sections.ts#L64)), so the sub-hub redirects back to `/dashboard/management?unauthorized=true` ([`page.tsx:17-23`](../../../src/app/%28dashboard%29/dashboard/management/user-management/page.tsx#L17)) and shows an error toast. - Fix: in `getVisibleManagementItems`, also require `SECTIONS_BY_MODULE[item.path]` (when present) to contain at least one section the user can open. Alternatively, remove Associate and Fellow from `USER_MANAGEMENT_HUB_ROLES`. | The card is shown only to roles that can open at least one page inside it. | Rechecked in today's code: still there |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 4-column grid. An Admin's 10 cards fit in 3 rows. |
| Tablet 768×1024 | 2 columns, so 5 rows of tall `p-6` cards. Acceptable. |
| Mobile 390×844 | 1 column. Each module card is about 170 px tall (12×12 icon, title, 2-line description, hidden footer), so an Admin scrolls about 1,700 px. The search box helps but sits above a long list. |

Recommended: below `sm`, render the modules as a compact list (`flex items-center gap-3 p-3`, icon 8×8, title + one-line description) and remove the empty `mt-4` footer.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| 11px module line | [`page.tsx:85`](../../../src/app/%28dashboard%29/dashboard/management/page.tsx#L85) | Low | `text-xs` ([DS-04](../shared/design-direction.md)) |
| Search input is labelled | `aria-label` at [`management-search.tsx:99`](../../../src/app/%28dashboard%29/dashboard/management/management-search.tsx#L99) | — | No change needed |

## Table, modal, sheet or page?

**List** grouped by section, with sub-pages linked directly. No dialog.

## Data and images kept

Nothing is removed. Search and all ten sections with their descriptions and sub-pages: Verification Portal, User Management, Organization Hub, Task Hub, Community Settings, Manage Achievements, System & Configurations, Homepage, Notifications, Weekly Twitches.

## Field check

3 of the 5 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Search management modules and pages; Pages.

## Components

- **Reuse as they are:** `PageHeader`, `SearchBar`, `Card`, `Badge`

[Back to the index](../README.md)
