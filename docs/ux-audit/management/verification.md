# Verification hub

| | |
|---|---|
| **Route** | `/dashboard/management/verification` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 1 medium, 2 low |

The one hub where a count matters, and it shows none.

**What makes this page its own:** Three queues shown as rings: how much of this month is decided, and how long people have waited.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Verification hub, laptop](../assets/existing/code_management_verification.webp)

**Phone**

![Existing: Verification hub, phone](../assets/existing/code_management_verification-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Verification hub](../assets/proposed/management_verification.light.webp)

### Dark theme

![Proposed, dark: Verification hub](../assets/proposed/management_verification.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| All clear | Nothing is waiting | New requests show up here first. | Management |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | You must open each queue to learn whether anything waits. | [`page.tsx`](../../../src/app/%28dashboard%29/dashboard/management/verification/page.tsx) | Totals the lists already return. |
| 2 | Medium | "Centralized panel for all pending approvals & verifications." | [`page.tsx:11`](../../../src/app/%28dashboard%29/dashboard/management/verification/page.tsx#L11). Also in the second audit (MGT-VER-01) | "Requests waiting for a decision". Show a count chip per card ("12 pending") from the existing list endpoints' `count`, add cards for Leave reviews and Monthly reviews (Admin-visible), and sort cards by pending count. If counts are not feasible, change the copy to "Verification queues". |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | Low | **Duplicate "Role Verification" entry points with different targets and descriptions** (MGT-VER-02). This hub's "Role Verification" opens the default Mentor tab ([`management-sections.ts:103-105`](../../../src/lib/management-sections.ts#L103)); the User Management hub's card with the same name opens `?tab=enabler` with a different description (`:89-95`). | Keep a single canonical card (this hub) or make both identical. | File changed since; recheck when you fix it |
| 4 | Low | **Card titles aren't headings; low-contrast icon tiles; hover-only affordances** (MGT-VER-03). Card title is a `<p>` (`page.tsx:68-70`), so the grid has no heading structure under the `h1`. Icon tiles use `bg-warning/15 text-warning` / `bg-success/15 text-success` (from `iconBg`, [DS-05](../shared/buttons-and-colour.md)). The card has hover lift/ring (`:57`) but no explicit `focus-visible` ring and animates `hover:-translate-y-0.5` without reduced-motion handling ([DS-02](../shared/design-direction.md)). | `<h2 className="text-sm font-semibold">` for titles; add `focus-visible:ring-2 focus-visible:ring-ring`; wrap translate in `motion-safe:`. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 3 cards in one row (`lg:grid-cols-3`). |
| Tablet 768×1024 | 2 + 1 cards (`sm:grid-cols-2`); orphan card. |
| Mobile 390×844 | 1 column; cards are full-width links — good touch targets. |

## Table, modal, sheet or page?

**List** with waiting counts. No dialog.

## Data and images kept

Nothing is removed. Role Verification, Session Verification, Task Verification.

## Field check

1 of the 1 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `PageHeader`, `Card`, `Badge`, `Button`

[Back to the index](../README.md)
