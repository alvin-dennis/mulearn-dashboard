# System hub

| | |
|---|---|
| **Route** | `/dashboard/management/system` |
| **Score today** | 4/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 5 medium, 2 low |

Four unrelated tools under one vague name.

**What makes this page its own:** Four switches for the whole platform; the risky one says so.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: System hub, laptop](../assets/existing/code_management_system.webp)

**Phone**

![Existing: System hub, phone](../assets/existing/code_management_system-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: System hub](../assets/proposed/management_system.light.webp)

### Dark theme

![Proposed, dark: System hub](../assets/proposed/management_system.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | "Configure dynamic content types." hides that Dynamic Type grants people access. | [`management-sections.ts:346`](../../../src/lib/management-sections.ts#L346) | "Give a role or person access to a tool." |
| 2 | Medium | "Error reports" and "vouchers" sit together with no grouping. | [`page.tsx`](../../../src/app/%28dashboard%29/dashboard/management/system/page.tsx) | Clear one-line descriptions. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | Medium | **Hub shows a single card to Associates and Tech Team (needless click)** (MGT-SYS-01). After filtering ([`page.tsx:16-18`](../../../src/app/%28dashboard%29/dashboard/management/system/page.tsx#L16)), Associates see only "Features" and Tech Team sees only "Error Log" (`SYSTEM_ITEMS` roles, [`management-sections.ts:310-345`](../../../src/lib/management-sections.ts#L310)). The page only redirects when the list is empty ([`page.tsx:20-22`](../../../src/app/%28dashboard%29/dashboard/management/system/page.tsx#L20)). | When `visibleItems.length === 1`, call `redirect(visibleItems[0].href)`. Better still, link the Management hub card straight to that page for such roles, so the hub level disappears for them. | File changed since; recheck when you fix it |
| 4 | Medium | **Module described three different ways; Features never mentioned** (MGT-SYS-02). The subtitle says "Manage point distribution, error reports, and dynamic categories." ([`page.tsx:42`](../../../src/app/%28dashboard%29/dashboard/management/system/page.tsx#L42)). The metadata says "Configure point distribution, system diagnostics, and types." ([`page.tsx:11`](../../../src/app/%28dashboard%29/dashboard/management/system/page.tsx#L11)). The parent hub card says "Manage karma point vouchers, error log reports, and dynamic types." ([`management-items.ts:113`](../../../src/lib/management-items.ts#L113)). None of them mentions Features, which is the first card and the only one Associates get. | Use one string in all three places: "Feature toggles, karma vouchers, error logs and dynamic types." Better still, generate the subtitle from `visibleItems.map(i => i.title)` so it lists only what this user can open. | The cited code is unchanged |
| 5 | Medium | **Cards have no visible keyboard-focus style** (MGT-SYS-03). The card `Link` defines hover styles (`hover:-translate-y-0.5 hover:shadow-md hover:ring-1`) but no `focus-visible:` style ([`page.tsx:52`](../../../src/app/%28dashboard%29/dashboard/management/system/page.tsx#L52)). Focus relies on the browser default outline, which the global `outline-ring/50` base rule may soften ([`globals.css:168`](../../../src/app/globals.css#L168)). | Add `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2` to the card link, and reuse the same class in the shared card component (see MGT-SYS-04). | The cited code is unchanged |
| 6 | Low | **Hub header and card grid are duplicated markup instead of shared components** (MGT-SYS-04). The back link, `h1` header and card markup ([`page.tsx:26-80`](../../../src/app/%28dashboard%29/dashboard/management/system/page.tsx#L26)) are copied in the Task Hub ([`page.tsx:18-80`](../../../src/app/%28dashboard%29/dashboard/management/tasks/page.tsx#L18)) and in the Features page header. The `h1` is `text-3xl tracking-tight`, not `PageHeader`'s `text-2xl` ([DS-03](../shared/design-direction.md)). | Extract a `ModuleHub` (back link + `PageHeader` + `SectionCardGrid`) and use it for all module hubs. | The cited code is unchanged |
| 7 | Low | **Features card icon bypasses tokens** (MGT-SYS-05). `iconBg: "bg-emerald-500/15 text-emerald-500"` ([`management-sections.ts:316`](../../../src/lib/management-sections.ts#L316)) is the only raw palette colour in `SYSTEM_ITEMS` ([DS-08](../shared/design-direction.md)). `emerald-500` on its own 15% tint is low-contrast for the glyph. | Use `bg-success/15 text-success` or `bg-brand-purple/15 text-brand-purple`. | File changed since; recheck when you fix it |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Three-column grid. With 1–2 cards (Associate, Tech Team, Fellow), most of the row is empty (MGT-SYS-01). |
| Tablet 768×1024 | Two-column grid. Fine. |
| Mobile 390×844 | Single column with full-width cards. The whole card is the tap target, so touch size is fine. |

Recommended: collapse the hub for single-card roles (MGT-SYS-01).

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Hover lift animation ignores reduced motion | `hover:-translate-y-0.5 transition-all` [`page.tsx:52`](../../../src/app/%28dashboard%29/dashboard/management/system/page.tsx#L52), see [DS-02](../shared/design-direction.md) | Low | `motion-safe:hover:-translate-y-0.5` |
| Card titles are `<p>`, not headings, so screen-reader users can't jump between cards by heading | [`page.tsx:65`](../../../src/app/%28dashboard%29/dashboard/management/system/page.tsx#L65) | Low | Render titles as `h2` (styled the same) |

## Table, modal, sheet or page?

**List** of links. No dialog.

## Data and images kept

Nothing is removed. Features, Karma Voucher, Error Log, Dynamic Type.

## Field check

1 of the 1 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `PageHeader`, `Card`, `Button`

[Back to the index](../README.md)
