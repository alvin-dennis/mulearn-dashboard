# Intern overview

| | |
|---|---|
| **Route** | `/dashboard/intern` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 7 medium, 4 low |

Several widgets of equal weight. Today's timesheet, the one daily duty, does not lead.

**What makes this page its own:** One sentence tells an intern whether today is done; the rest of the page is proof of the month.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Intern overview, laptop](../assets/existing/code_intern_home.webp)

**Phone**

![Existing: Intern overview, phone](../assets/existing/code_intern_home-phone.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Intern overview](../assets/proposed/intern_home.light.webp)

### Dark theme

![Proposed, dark: Intern overview](../assets/proposed/intern_home.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Inactive | Your internship is no longer active | You can still read your history. | Activity Log |
| At risk | Your lead has flagged you as at risk | See the reason and talk to them. | View my team |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | The leave dialog is wired in but no button opens it. | [`intern-client.tsx:16`](../../../src/app/%28dashboard%29/dashboard/intern/intern-client.tsx#L16) | Add Apply for leave to the header. |
| 2 | Medium | "Global Rank" and karma come before today's work. | [`intern-stats-cards.tsx:128`](../../../src/features/intern/components/intern-stats-cards.tsx#L128) | Lead with the timesheet status. |
| 3 | Medium | "No top interns yet" and "No recent activity" have no action. | [`leaderboard.tsx:227`](../../../src/features/intern/components/leaderboard.tsx#L227) | Link to Tasks. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **Intern section has no persistent sub-navigation** (INT-HOME-01). Eight intern pages are reachable only from this page's tiles and two in-card buttons. The sidebar has a single "Intern" item ([`nav-config.ts:370-377`](../../../src/lib/nav-config.ts#L370)) that is not highlighted on sub-pages ([`app-sidebar.tsx:93-97`](../../../src/components/dashboard/app-sidebar.tsx#L93)). Leaderboard and Activity Log are not among the tiles ([`active-quests.tsx:12-74`](../../../src/features/intern/components/active-quests.tsx#L12)). | Make "Intern" a collapsible sidebar group, like the management groups, with children Overview · Timesheet · Tasks · Monthly Review · Leave · Team · Leaderboard · Activity Log. Use `isPathWithin` for the parent highlight. Pick one label per page and use it everywhere: sidebar, tile, `metadata.title` and `h1` (e.g. "Tasks", not Task Tracker / Intern Tasks). | File changed since; recheck when you fix it |
| 5 | Medium | **Quick-action tiles dominate the page and skip heading levels** (INT-HOME-02). Six tiles with `p-6`, 32px icons in 64px tinted tiles, `border-2` and `shadow-lg` ([`active-quests.tsx:90-97`](../../../src/features/intern/components/active-quests.tsx#L90)), each with its own colour (brand-blue, success, purple, warning, chart-3, chart-5, lines 18-72). There is no section heading, and the tile titles are `h4` directly under the page `h1` (line 100). | Add an `h2` "Quick actions". Render the tiles as a compact row of `Button variant="outline"` links, or as 2-line list items with a 20px icon on the left, one neutral colour, at `grid-cols-2 md:grid-cols-3 xl:grid-cols-6`. Mark the external Playbook link with an `ExternalLink` icon and the sr-only text "(opens in new tab)". | The cited code is unchanged |
| 6 | Medium | **Stat cards look interactive but are not** (INT-HOME-03). Each KPI card has `hover:shadow-xl hover:-translate-y-1` plus a blurred colour blob ([`intern-stats-cards.tsx:105-106,`](../../../src/features/intern/components/intern-stats-cards.tsx#L105)), but none is a link. | Either remove the hover lift and the blobs, or make the cards real links (Rank → `/dashboard/intern/leaderboard`, Completed Tasks → `/dashboard/intern/tasks`) with a visible focus ring. | The cited code is unchanged |
| 7 | Medium | **API errors are shown as "nothing here yet"** (INT-HOME-06). `EliteLeaders` and `QuestLog` read only `isLoading`. When a query fails they render the empty copy "No top interns yet" ([`leaderboard.tsx:221-230`](../../../src/features/intern/components/leaderboard.tsx#L221)) and "No recent activity" ([`activity-log.tsx:198-207`](../../../src/features/intern/components/activity-log.tsx#L198)). The KPI cards show `0` karma and `#—` ([`intern-stats-cards.tsx:96-100`](../../../src/features/intern/components/intern-stats-cards.tsx#L96)). | Pass `isError` to each widget and render `InlineErrorFallback` with a retry (`refetch`) in place of the table or number. | File changed since; recheck when you fix it |
| 8 | Medium | **Clickable table rows and links wrapped around buttons** (INT-HOME-07). Activity rows are `<tr role="button" tabIndex={0}>` ([`activity-log.tsx:148-158`](../../../src/features/intern/components/activity-log.tsx#L148)), which removes their table semantics. "View History" and "Full Board" are `<Link><Button/></Link>` ([`activity-log.tsx:212-220`](../../../src/features/intern/components/activity-log.tsx#L212), [`leaderboard.tsx:149-157`](../../../src/features/intern/components/leaderboard.tsx#L149)), a button inside a link. | Keep `<tr>` plain and make the activity title a `<button>` (or the whole row a list item). Use `<Button asChild><Link …/></Button>`. | File changed since; recheck when you fix it |
| 9 | Low | **Loading skeleton does not match the loaded layout** (INT-HOME-04). The skeleton renders **4** cards in `md:grid-cols-2 lg:grid-cols-4` ([`intern-stats-cards.tsx:76-77`](../../../src/features/intern/components/intern-stats-cards.tsx#L76)). Loaded content is **3** cards in `md:grid-cols-1 lg:grid-cols-3` (line 103). | Render 3 skeletons with the same grid. Use `sm:grid-cols-3` for both states. | The cited code is unchanged |
| 10 | Low | **Emoji rank messages and inconsistent rank naming** (INT-HOME-05). Rank captions are emoji-prefixed strings ("👑 King of the hill!", "🚀 …", [`intern-stats-cards.tsx:6-30`](../../../src/features/intern/components/intern-stats-cards.tsx#L6)), shown in `text-chart-2` (line 136). The same ranking is called "Global Rank" (line 128), "Top Interns · All-time Hall of Fame" ([`leaderboard.tsx:142-147`](../../../src/features/intern/components/leaderboard.tsx#L142)) and "Reward Leaderboard" on the leaderboard page. | Drop the emoji. Use plain captions ("3 places from Top 10"). Name it "Intern rank" / "Intern leaderboard" everywhere. When rank is null, show "Not ranked yet". | The cited code is unchanged |
| 11 | Low | **Cramped two-column split at tablet width** (INT-HOME-08). `md:grid-cols-7` with `md:col-span-4` / `md:col-span-3` ([`intern-client.tsx:34-54`](../../../src/app/%28dashboard%29/dashboard/intern/intern-client.tsx#L34)) starts at 768px, before the sidebar is subtracted. The tiles inside are `sm:grid-cols-2` ([`active-quests.tsx:79`](../../../src/features/intern/components/active-quests.tsx#L79)). | Switch the split to `lg:grid-cols-7` and stack below `lg`. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 12 | Low | **Leave dialog is mounted but can never open** (INT-HOME-B1). The dialog is dead UI on every page load, and a second leave form implementation is maintained beside the inline form on `/intern/leave` (see INT-LEAVE-09). | Either a "Request leave" action opens `LeaveFormDialog`, or the dialog is not mounted. | Rechecked in today's code: still there |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Tiles take most of the first screen (INT-HOME-02). KPI hover lift (INT-HOME-03). |
| Tablet 768×1024 | 4/7 + 3/7 split too early (INT-HOME-08). KPI cards stack in one column (INT-HOME-04). |
| Mobile 390×844 | Everything stacks: header, 3 KPI cards, 6 full-width tiles (~180px each), Top Interns, Activity Log. The intern scrolls ~1,100px of launchers before seeing data. Activity Log hides the "Submitted" column with container queries (`@md:table-cell`, [`activity-log.tsx:137`](../../../src/features/intern/components/activity-log.tsx#L137)), which works. Names truncate at 120px ([`leaderboard.tsx:197`](../../../src/features/intern/components/leaderboard.tsx#L197)). |

Recommended: compact tile list on mobile (2 columns, 64px high), and show Activity first.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Status shown in avatar corner badge with `title` only | intern-header.tsx:168-182 | Low | Already duplicated by the text badge; hide the corner badge from AT (`aria-hidden`) |
| Playbook opens a new tab without warning | active-quests.tsx:64-68, 85-88 | Low | Add icon + sr-only "(opens in new tab)" |
| Success/warning text on tints | intern-header.tsx:38-47; intern-stats-cards.tsx:118 | Medium | See [DS-05](../shared/buttons-and-colour.md) |
| Decorative motion (hover lift, scale-110) with no reduced-motion handling | intern-stats-cards.tsx:105; active-quests.tsx:95 | Low | See [DS-02](../shared/design-direction.md) |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Activity details | Large dialog, 805 lines, many types | Sheet with the same details |
| Apply for Leave | Type, dates, reason | Keep; open it from the header |

**Drawn above:** Apply for Leave; Activity details: task; Activity details: timesheet.

## Table, modal, sheet or page?

Page of cards. Activity is a **table**; details open in a **sheet**.

## Data and images kept

Nothing is removed. Welcome with team and status, total karma, global rank, completed tasks, quick links (Daily Timesheet, Task Tracker, Monthly Review, Leave Desk, My Team, Playbook), recent activity, karma history with items waiting for appraisal, top interns.

## Field check

60 of the 66 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built (most belong to another role's version of this shared page, which has its own doc):** Intern Dashboard; Reason / Notes; Period; Rejected; Nothing submitted yet.

## Components

- **Reuse as they are:** `StatCard`, `Alert`, `Card`, `Table`, `Badge`, `Button`

[Back to the index](../README.md)
