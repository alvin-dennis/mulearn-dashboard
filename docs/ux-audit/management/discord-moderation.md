# Discord moderation

| | |
|---|---|
| **Route** | `/dashboard/management/discord-moderation` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 7 medium, 1 low |

Two useful views: what is waiting, and who has been reviewing.

**What makes this page its own:** The checking steps are drawn as one path, so you see where tasks get stuck.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Discord moderation, laptop](../assets/existing/code_management_discord-moderation.webp)

**Phone**

![Existing: Discord moderation, phone](../assets/existing/code_management_discord-moderation-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Discord moderation](../assets/proposed/management_discord-moderation.light.webp)

### Dark theme

![Proposed, dark: Discord moderation](../assets/proposed/management_discord-moderation.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Quiet day | No tasks on this date | Pick another day. | Today |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | No error state. | [`task-list-table.tsx`](../../../src/features/discord-moderation/components/task-list-table.tsx) | `QueryErrorState`. |
| 2 | Medium | "Peer" and "Appraiser" are not explained. | [`discord-moderation-page.tsx:51`](../../../src/features/discord-moderation/components/discord-moderation-page.tsx#L51) | "First check" and "Final check", with the role names in brackets. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | Medium | **Wrong section eyebrow, no `h1`, no way back** (MGT-DISC-01). The eyebrow reads "System Management" ([`discord-moderation-page.tsx:49-52`](../../../src/features/discord-moderation/components/discord-moderation-page.tsx#L49)), but the page lives under Community Settings. The title is a `CardTitle` `div` ([`discord-moderation-page.tsx`](../../../src/features/discord-moderation/components/discord-moderation-page.tsx)). There is no breadcrumb or back link. | Remove the eyebrow and use `PageHeader title="Discord moderation" description="Moderator activity and the karma-approval queue."`. Add a breadcrumb `Management › Community › Discord moderation`. | The cited code is unchanged |
| 4 | Medium | **Leaderboard / Tasks "tabs" are unlabelled toggle buttons** (MGT-DISC-02). Two `Button`s with `aria-label="Leaderboard tab"` / `"Tasks tab"` ([`discord-moderation-page.tsx:89-106`](../../../src/features/discord-moderation/components/discord-moderation-page.tsx#L89)). There is no `role="tablist"`/`tab`, no `aria-selected` and no `aria-pressed`. The selected state is shown only by the filled vs outline variant. | Use `<Tabs value={activeTab} onValueChange={…}>` with `TabsList` / `TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>`. Put the Peer/Appraiser select inside the Leaderboard `TabsContent`. | The cited code is unchanged |
| 5 | Medium | **Peer/Appraiser select has no label and shifts the toggle row** (MGT-DISC-03). The `SelectTrigger` has no label or `aria-label` ([`discord-moderation-page.tsx:64-85`](../../../src/features/discord-moderation/components/discord-moderation-page.tsx#L64)). It renders only on the Leaderboard tab, so the tab buttons jump left when switching to Tasks ([`discord-moderation-page.tsx`](../../../src/features/discord-moderation/components/discord-moderation-page.tsx)). The page never explains "Peer" and "Appraiser". | Put the tabs first and the select second, inside the Leaderboard panel, with a visible `Label` "Leaderboard type". Add helper text: "Peer = first-level approvals, Appraiser = final approvals." | The cited code is unchanged |
| 6 | Medium | **Status chips use white text on light brand colours** (MGT-DISC-04). "Pending" is `bg-warning text-primary-foreground`, and "Karma Awarded" is `bg-success text-primary-foreground` ([`task-list-table.tsx:26-32`](../../../src/features/discord-moderation/components/task-list-table.tsx#L26)). White on `#ff8d0c` / `#4caf50` is about 2.3–2.8:1. | Use dark text on solid fills (`text-foreground`), or a tinted chip with darker text tokens, and add a leading icon (Clock / Check / Award) so status doesn't rely on colour. | The cited code is unchanged |
| 7 | Medium | **"Moderation" page has no moderation actions** (MGT-DISC-05). The pending stat cards are static ([`pending-counts-card.tsx:86-103`](../../../src/features/discord-moderation/components/pending-counts-card.tsx#L86)). The task log rows have no action column (`id={[]}`, [`task-list-table.tsx:163`](../../../src/features/discord-moderation/components/task-list-table.tsx#L163)). The only interaction is a generic "View" link to Discord ([`task-list-table.tsx:51-59`](../../../src/features/discord-moderation/components/task-list-table.tsx#L51)). | Make each stat card a button that sets a status filter on the log (`Status: Pending`). Add a status `Select` to the log toolbar. Rename the link "Open in Discord" with `aria-label="Open {task} by {user} in Discord"`. | The cited code is unchanged |
| 8 | Low | **Inconsistent table typography and labels** (MGT-DISC-06). The task table headers are `text-xl` and the Sl.no column is `w-1/5` ([`task-list-table.tsx:169-170`](../../../src/features/discord-moderation/components/task-list-table.tsx#L169)), so a serial number takes 20% of the width. The leaderboard uses "Muid" ([`moderator-leaderboard.tsx:24`](../../../src/features/discord-moderation/components/moderator-leaderboard.tsx#L24), [`moderator-leaderboard.tsx`](../../../src/features/discord-moderation/components/moderator-leaderboard.tsx)) where the rest of the app uses "MUID". The "pending" badge is `text-[11px]` ([`pending-counts-card.tsx:197`](../../../src/features/discord-moderation/components/pending-counts-card.tsx#L197), [DS-04](../shared/design-direction.md)). | Drop `thClassName="text-xl"` and `slNoClassName="w-1/5"`, rename the column to "MUID", and use `text-xs` for the badge. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 9 | Medium | **Task log search filters only the current page, but pagination shows server totals** (MGT-DISC-B1). The search is applied client-side to the rows of the current page ([`task-list-table.tsx:109-126`](../../../src/features/discord-moderation/components/task-list-table.tsx#L109)) and doesn't reset the page. Pagination still says "Showing 1 to 10 out of {server total}" ([`task-list-table.tsx:172-186`](../../../src/features/discord-moderation/components/task-list-table.tsx#L172)). A match on another page shows "No data to display", and the shared table then hides the pagination ([`Table.tsx:309`](../../../src/components/dashboard/table/Table.tsx#L309)). | Add server-side search to the endpoint. Until then, label the box "Filter this page…" and hide the total count while a filter is active. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Fine. The leaderboard columns are fixed at 10/30/30/30%. |
| Tablet 768×1024 | The stat cards sit 2-up. The task table's 5 columns fit. |
| Mobile 390×844 | The control row `flex items-center gap-3` doesn't wrap ([`discord-moderation-page.tsx:61`](../../../src/features/discord-moderation/components/discord-moderation-page.tsx#L61)): a `w-44` select plus two buttons is about 330 px, which only just fits. The `text-xl` headers and the `w-1/5` Sl.no force horizontal scroll in the task table ([DS-01](../shared/design-direction.md)). The stat cards stack. |

Recommended: add `flex-wrap` to the control row, drop the oversized header classes, and use a two-line row on mobile (user + status chip; task + Discord link).

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Date filter is properly labelled | [`pending-counts-card.tsx:41-55`](../../../src/features/discord-moderation/components/pending-counts-card.tsx#L41) | — | No change needed |

## Table, modal, sheet or page?

Page with **tabs**: Tasks and Leaderboard, both paged **tables**.

## Data and images kept

Nothing is removed. Peer Pending, Appraiser Pending; tasks with user, task, status (Pending, Peer Approved, Appraiser Approved, Karma Awarded) and Discord link; leaderboard of peers or appraisers with name, muid and task count; date filter.

## Field check

14 of the 15 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Muid.

## Components

- **Reuse as they are:** `StatCard`, `Tabs`, `Table`, `Badge`, `QueryErrorState`

[Back to the index](../README.md)
