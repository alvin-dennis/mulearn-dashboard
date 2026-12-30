# User management hub

| | |
|---|---|
| **Route** | `/dashboard/management/user-management` |
| **Score today** | 4/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 5 medium, 3 low |

A page of cards between the main hub and the tools.

**What makes this page its own:** Five doors, each with a live number on it, so you know which room is busy.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: User management hub, laptop](../assets/existing/code_management_user-management.webp)

**Phone**

![Existing: User management hub, phone](../assets/existing/code_management_user-management-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: User management hub](../assets/proposed/management_user-management.light.webp)

### Dark theme

![Proposed, dark: User management hub](../assets/proposed/management_user-management.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | An extra stop with no information of its own. | [`page.tsx`](../../../src/app/%28dashboard%29/dashboard/management/user-management/page.tsx) | Compact list; the main hub links straight to the tools. |
| 2 | Medium | "Manage intern accounts." and "Manage Interns" repeat each other. | [`management-sections.ts:84`](../../../src/lib/management-sections.ts#L84) | Descriptions that say what you do there. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | Medium | **Intern Leads get a one-card hub** (MGT-UMHUB-01). For Intern Leads the only visible card is "Manage Interns" (`INTERN_MANAGEMENT_ROLES`, [`management-sections.ts:81-88`](../../../src/lib/management-sections.ts#L81)). The page redirects only when no card is visible ([`page.tsx:21-23`](../../../src/app/%28dashboard%29/dashboard/management/user-management/page.tsx#L21)). | `if (visibleItems.length === 1) redirect(visibleItems[0].href)`. Give Intern Leads a direct sidebar item "Interns". | File changed since; recheck when you fix it |
| 4 | Medium | **"Role Verification" card duplicates the Verification Portal and opens only the Enabler tab** (MGT-UMHUB-02). The card "Role Verification – Verify and assign roles to users." links to `?tab=enabler` ([`management-sections.ts:89-96`](../../../src/lib/management-sections.ts#L89)). The Verification Portal has a card with the same title that opens the default Mentor tab ([`management-sections.ts:100-108`](../../../src/lib/management-sections.ts#L100)). | Remove it from this hub. If quick access is needed, rename it "Enabler requests" with the description "Review enabler role requests." | File changed since; recheck when you fix it |
| 5 | Low | **Three different descriptions, and card copy that doesn't match the pages** (MGT-UMHUB-03). The metadata says "Manage accounts, permissions, interns, and role assignments." ([`page.tsx:11`](../../../src/app/%28dashboard%29/dashboard/management/user-management/page.tsx#L11)), the subtitle says "Manage user accounts, permissions, interns, and verify roles." ([`page.tsx`](../../../src/app/%28dashboard%29/dashboard/management/user-management/page.tsx)), and the hub card says "Manage users, role permissions, interns, and role verification." ([`management-items.ts:50`](../../../src/lib/management-items.ts#L50)). "Manage Users – Add, edit, and delete" ([`management-sections.ts:67`](../../../src/lib/management-sections.ts#L67)) promises an add action the page doesn't have (MGT-USERS-04). "Manage Roles – configure user role permissions" ([`management-sections.ts`](../../../src/lib/management-sections.ts)) promises a permission editor that doesn't exist (MGT-ROLES-05). | Use one subtitle: "Find users, manage roles and interns." Card copy: "Users – Find, edit and delete accounts", "Roles – Create roles and manage members", "Interns – Manage intern accounts and assignments". | File changed since; recheck when you fix it |
| 6 | Low | **Status colours used as decoration on the cards** (MGT-UMHUB-04). Manage Users uses `bg-warning/15 text-warning` and Manage Roles uses `bg-success/15 text-success` ([`management-sections.ts:70`](../../../src/lib/management-sections.ts#L70), [`management-sections.ts`](../../../src/lib/management-sections.ts)), as icon tints with no status meaning. The warning tint on white is also low contrast ([DS-05](../shared/buttons-and-colour.md)). | Use the neutral `bg-muted text-foreground` tiles on all hub cards (see MGT-HUB-07). | File changed since; recheck when you fix it |
| 7 | Low | **Card titles not headings; no focus style** (MGT-UMHUB-05). The titles are `<p>`, and the link has no `focus-visible` style ([`page.tsx:50-64`](../../../src/app/%28dashboard%29/dashboard/management/user-management/page.tsx#L50)). This is the same pattern as MGT-COMM-04. | Use the shared hub card with an `h2` and `focus-visible:ring-2` (MGT-COMM-05). | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 8 | Medium | **Associates and Fellows are allowed in, then bounced with "unauthorized"** (MGT-UMHUB-B1). The route and the hub card allow Associate and Fellow (`USER_MANAGEMENT_HUB_ROLES`, [`roles.ts:127-132`](../../../src/lib/auth/roles.ts#L127); [`management-items.ts:53`](../../../src/lib/management-items.ts#L53)). Every card needs Admin or Intern Lead ([`management-sections.ts:64-97`](../../../src/lib/management-sections.ts#L64)), so `visibleItems` is empty and the page redirects to `/dashboard/management?unauthorized=true` with an error toast ([`page.tsx:17-23`](../../../src/app/%28dashboard%29/dashboard/management/user-management/page.tsx#L17)). | Remove Associate and Fellow from `USER_MANAGEMENT_HUB_ROLES`, or derive the hub roles from the union of its sections' roles so the two can't drift (also fixes MGT-HUB-B1). | Rechecked in today's code: still there |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 3 columns, so 4 Admin cards wrap 3 + 1. Use `lg:grid-cols-4` or `lg:grid-cols-2` for an even grid. |
| Tablet 768×1024 | 2 × 2. Fine. |
| Mobile 390×844 | 1 column of about 150 px cards. Fine. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Hover motion, no reduced-motion handling | [`page.tsx:50`](../../../src/app/%28dashboard%29/dashboard/management/user-management/page.tsx#L50) | Low | [DS-02](../shared/design-direction.md) |

## Table, modal, sheet or page?

**List** of links with one line each. No dialog.

## Data and images kept

Nothing is removed. Manage Users, Manage Roles, Manage Interns, Intern Appraisal, Role Verification.

## Field check

1 of the 1 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `PageHeader`, `Card`, `Separator`, `Button`

[Back to the index](../README.md)
