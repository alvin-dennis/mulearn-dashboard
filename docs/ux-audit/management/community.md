# Community hub

| | |
|---|---|
| **Route** | `/dashboard/management/community` |
| **Score today** | 4/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 4 medium, 3 low |

Five more cards in front of five tools.

**What makes this page its own:** Places and groups side by side, each tile stating how many things live inside.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Community hub, laptop](../assets/existing/code_management_community.webp)

**Phone**

![Existing: Community hub, phone](../assets/existing/code_management_community-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Community hub](../assets/proposed/management_community.light.webp)

### Dark theme

![Proposed, dark: Community hub](../assets/proposed/management_community.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | "Manage educational levels and institutions" does not describe College Levels, which ranks campuses. | [`management-sections.ts:287`](../../../src/lib/management-sections.ts#L287) | "See each college's level, members and karma." |
| 2 | Low | "Community Settings" holds tools, not settings. | [`page.tsx:10`](../../../src/app/%28dashboard%29/dashboard/management/community/page.tsx#L10) | "Community". |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | Medium | **Associates and Discord Moderators get a one-card hub** (MGT-COMM-01). After filtering, Associates see only "Channels" (`MANAGEMENT_ROLES`) and Discord Moderators see only "Discord Moderation" ([`management-sections.ts:292-307`](../../../src/lib/management-sections.ts#L292)). The page redirects only when the list is empty ([`page.tsx:22-24`](../../../src/app/%28dashboard%29/dashboard/management/community/page.tsx#L22)). | `if (visibleItems.length === 1) redirect(visibleItems[0].href)`. For Discord Moderators, add a direct sidebar item "Discord Moderation" (`DISCORD_MODERATION_ROLES`). | File changed since; recheck when you fix it |
| 4 | Medium | **Labels and descriptions don't match the destination pages** (MGT-COMM-02). The subtitle says "…channels, and integrations." ([`page.tsx:42-43`](../../../src/app/%28dashboard%29/dashboard/management/community/page.tsx#L42)), but the hub card says "…channels, and Discord moderation." ([`management-items.ts:104`](../../../src/lib/management-items.ts#L104)). Card titles differ from page titles: "Locations" → "Location Management", "College Levels" → "Community: College Levels". "Discord Moderation – Moderate and manage Discord integration." ([`management-sections.ts:302`](../../../src/lib/management-sections.ts#L302)) opens a read-only leaderboard and log with no moderation actions, whose eyebrow reads "System Management" ([`discord-moderation-page.tsx:49-52`](../../../src/features/discord-moderation/components/discord-moderation-page.tsx#L49)). "College Levels – Manage educational levels and institutions." opens a read-only report (MGT-CLVL-01). "Channels – Configure communication channels." is really a registry of Discord channel IDs. | Make each card title equal to its destination `h1`. Rewrite the descriptions to say what the page does: "Discord channels – Channel IDs the bot posts to", "Discord moderation – Moderator leaderboard and karma-approval log", "College levels report – Growth per college". Use one subtitle string for the hub and its card. | File changed since; recheck when you fix it |
| 5 | Medium | **Grouping mixes community, geography and college analytics** (MGT-COMM-03). "Community Settings" holds interest groups (community), Discord channels and moderation (integrations), locations (country/state/zone/district reference data) and a college growth report ([`management-sections.ts:267-308`](../../../src/lib/management-sections.ts#L267)). College data otherwise lives under the Organization Hub ([`management-sections.ts:224-265`](../../../src/lib/management-sections.ts#L224)). The sidebar also has its own "Interest Groups" entries ([DS-10](../shared/app-shell.md)). | Community = Interest Groups, Discord Channels, Discord Moderation. Move College Levels to Organizations. Move Locations to a "Reference data" group in System (or Organizations). See the IA proposal in [Management](../management/hub.md). | File changed since; recheck when you fix it |
| 6 | Low | **Card titles are not headings; no focus style** (MGT-COMM-04). Titles are `<p>` ([`page.tsx:66-68`](../../../src/app/%28dashboard%29/dashboard/management/community/page.tsx#L66)). The link has hover lift/ring but no `focus-visible` style, and the hover `-translate-y-0.5` / icon `scale-105` motion ignores reduced-motion settings ([`page.tsx:54`](../../../src/app/%28dashboard%29/dashboard/management/community/page.tsx#L54), [`page.tsx`](../../../src/app/%28dashboard%29/dashboard/management/community/page.tsx); [DS-02](../shared/design-direction.md)). | Use `<h2 className="text-sm font-semibold">`, add `focus-visible:ring-2 focus-visible:ring-ring`, and add `motion-reduce:transform-none`. | The cited code is unchanged |
| 7 | Low | **Hub markup duplicated across four sub-hubs** (MGT-COMM-05). The back link, header and card markup ([`page.tsx:28-84`](../../../src/app/%28dashboard%29/dashboard/management/community/page.tsx#L28)) are repeated in [`page.tsx:28-80`](../../../src/app/%28dashboard%29/dashboard/management/user-management/page.tsx#L28), [`page.tsx:38-90`](../../../src/app/%28dashboard%29/dashboard/management/homepage/page.tsx#L38) and `system/page.tsx`, while the main hub uses a different card. | Extract a `ModuleHub({ title, description, items })` component that uses `PageHeader` + a shared `SectionCard`, or retire the sub-hubs (see MGT-HUB redesign). | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 3 columns. An Admin's 5 cards leave one gap in the second row. |
| Tablet 768×1024 | 2 columns. Fine. |
| Mobile 390×844 | 1 column of roughly 150 px cards. The decorative chevron row adds height without information. |

Recommended: on mobile, use compact list rows (icon + title + description, chevron inline right).

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Back link has visible text | [`page.tsx:30-36`](../../../src/app/%28dashboard%29/dashboard/management/community/page.tsx#L30) | — | No change needed |

## Table, modal, sheet or page?

**List** of links. No dialog.

## Data and images kept

Nothing is removed. Interest Groups, College Levels, Locations, Channels, Discord Moderation.

## Field check

1 of the 1 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `PageHeader`, `Card`, `Button`

[Back to the index](../README.md)
