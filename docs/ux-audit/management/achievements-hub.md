# Achievements hub

| | |
|---|---|
| **Route** | `/dashboard/management/manage-achievements` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 3 medium, 5 low |

Six cards in front of six closely related tools.

**What makes this page its own:** Six tools become one row of tabs, and the newest badges are on show like medals.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Achievements hub, laptop](../assets/existing/code_management_achievements-hub.webp)

**Phone**

![Existing: Achievements hub, phone](../assets/existing/code_management_achievements-hub-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Achievements hub](../assets/proposed/management_achievements-hub.light.webp)

### Dark theme

![Proposed, dark: Achievements hub](../assets/proposed/management_achievements-hub.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | You return to the hub to move between related pages. | [`achievement-hub.tsx:19`](../../../src/features/achievements/components/achievement-hub.tsx#L19) | The same tab row on every achievement page. |
| 2 | Low | Six equal cards hide the usual order of work. | [`achievement-hub.tsx:70`](../../../src/features/achievements/components/achievement-hub.tsx#L70) | List them in order: create, add a rule, simulate, issue, check the logs. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | Medium | **Hub + six separate pages add a needless click; the module wants a tab bar** (MGT-ACH-01). The hub renders only six link cards ([`achievement-hub.tsx:17-61`](../../../src/features/achievements/components/achievement-hub.tsx#L17)). Every task (edit an achievement, tweak a rule, then simulate it) is Management → Manage Achievements → sub-page, then back to the hub (browser back), then another sub-page. Moving between Rules and Simulate — the most natural pair — costs 2 extra navigations each time. The code comment that describes this module says it "opens straight into a tabbed hub, so it has no landing grid" ([`management-sections.ts:171-172`](../../../src/lib/management-sections.ts#L171)), which is not what ships: it is a landing grid with no tabs. | Add `manage-achievements/layout.tsx` with a `PageHeader` ("Achievements") and a route-backed tab bar (`<nav aria-label="Achievements sections">` of `Link`s styled as `TabsList`, `aria-current="page"` on the active one): `Achievements \| Rules \| Simulate \| Issue / Revoke \| Bulk issue \| Logs`. Make `/manage-achievements` redirect to `/manage-achievements/list`. Under 640px let the tab bar scroll horizontally with a visible fade edge ([DS-01](../shared/design-direction.md)). See section 7. Fix the stale comment either way. | File changed since; recheck when you fix it |
| 4 | Medium | **No way back: neither the hub nor any sub-page has a back link or breadcrumb** (MGT-ACH-02). The hub has no "Back to Management" link (compare [`page.tsx:22-29`](../../../src/app/%28dashboard%29/dashboard/management/tasks/page.tsx#L22)). The six sub-pages render only their panel ([`page.tsx:13-17`](../../../src/app/%28dashboard%29/dashboard/management/manage-achievements/list/page.tsx#L13) and siblings). The only in-page route back is the "Cancel" link at the foot of Bulk Issue ([`bulk-issue-panel.tsx:292`](../../../src/features/achievements/components/bulk-issue-panel.tsx#L292)). | If MGT-ACH-01 is not done, add the same `ChevronLeft` "Back to Manage Achievements" link used on the System sub-pages above every sub-page title, and "Back to Management" on the hub. | File changed since; recheck when you fix it |
| 5 | Low | **Hub shows no data** (MGT-ACH-03). Cards carry static descriptions only ([`achievement-hub.tsx:18-60`](../../../src/features/achievements/components/achievement-hub.tsx#L18)); nothing tells the admin how many achievements/rules exist or how many inactive rules there are, although `useAchievements`/`useRules` are already available. | If the hub is kept, add a one-line count to each card ("42 achievements", "37 rules · 3 inactive"). Otherwise remove it per MGT-ACH-01. | The cited code is unchanged |
| 6 | Low | **Inconsistent names for the same pages** (MGT-ACH-04). The hub card, the hub-search entry, the browser `<title>` and the on-page heading each name the pages differently: "Achievement List" / "Achievements List" / "Achievement List \\| Management" / "Achievements"; "Rules" / "Achievement Rules"; "Issue / Revoke" / "Issue Achievement"; "Logs & Analytics" / "Achievement Logs" (and the tab inside is "Audit", heading "Audit Logs", table "Recent Issued Achievements"). "Simulate" is described as "Test achievement eligibility for any user" on the card but "Dry-run a rule before it goes live" in search, which are two different features. | Pick one name per page and use it in all four places: "Achievements", "Rules", "Simulate", "Issue / revoke", "Bulk issue", "Logs". Change the Simulate search description to "Check which achievements a user is eligible for." | File changed since; recheck when you fix it |
| 7 | Low | **Card copy says CSV, page accepts Excel only** (MGT-ACH-05). "Issue achievements in bulk via CSV upload." ([`achievement-hub.tsx:48`](../../../src/features/achievements/components/achievement-hub.tsx#L48)), but the upload accepts `.xlsx,.xls` and asks for an Excel file ([`bulk-issue-panel.tsx:247,276`](../../../src/features/achievements/components/bulk-issue-panel.tsx#L247)). | "Issue achievements to many users from an Excel sheet." | The cited code is unchanged |
| 8 | Low | **Hub cards have no visible keyboard-focus style; hover lift ignores reduced motion** (MGT-ACH-06). The card `Link` class list has hover states (`hover:-translate-y-0.5 hover:shadow-md hover:ring-1`) but no `focus-visible:` ring ([`achievement-hub.tsx:85`](../../../src/features/achievements/components/achievement-hub.tsx#L85)); the icon also scales on hover (line 91). No `motion-reduce:` variants ([DS-02](../shared/design-direction.md)). | Add `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2` and `motion-reduce:transform-none motion-reduce:transition-none`. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 3-column grid, two full rows. Fine. |
| Tablet 768×1024 | 2 columns, three rows. Fine. |
| Mobile 390×844 | 1 column, six tall cards (icon + text + lone chevron row) ≈ 6×150px; the chevron footer row wastes ~24px per card. No back link (MGT-ACH-02). |

Recommendation: on mobile, render cards as compact list rows (icon · title/description · chevron in one line, `p-4`).

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Card title is a `<p>`, so the grid has no heading structure for screen-reader navigation | [`achievement-hub.tsx:98`](../../../src/features/achievements/components/achievement-hub.tsx#L98) | Low | Use `<h2 className="text-sm font-semibold">` |
| Hover motion without `prefers-reduced-motion` handling ([DS-02](../shared/design-direction.md)) | [`achievement-hub.tsx:85,91`](../../../src/features/achievements/components/achievement-hub.tsx#L85) | Low | `motion-reduce:` variants |

## Table, modal, sheet or page?

**List** here, plus **tabs** across the achievement pages, each keeping its address.

## Data and images kept

Nothing is removed. Links to List, Rules, Simulate, Issue, Bulk Issue, Logs & Analytics.

## Field check

9 of the 9 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `PageHeader`, `Card`, `Tabs`, `Button`

[Back to the index](../README.md)
