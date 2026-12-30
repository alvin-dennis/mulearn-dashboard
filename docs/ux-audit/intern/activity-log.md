# Activity log

| | |
|---|---|
| **Route** | `/dashboard/intern/quest-log` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 7 medium, 4 low |

A useful record of everything sent for review. The address still says "quest-log".

**What makes this page its own:** Every point of karma has a story: what you did, which hashtag and how much it gave.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Activity log, laptop](../assets/existing/code_intern_activity-log.webp)

**Phone**

![Existing: Activity log, phone](../assets/existing/code_intern_activity-log-phone.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Activity log](../assets/proposed/intern_activity-log.light.webp)

### Dark theme

![Proposed, dark: Activity log](../assets/proposed/intern_activity-log.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| New | Nothing here yet | Submit a timesheet or a task and it shows up. | Timesheet |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | No error state. | [`activity-log-history.tsx`](../../../src/features/intern/components/activity-log-history.tsx) | `QueryErrorState`. |
| 2 | Low | The menu, title and address use different names. | [`activity-log-history.tsx:227`](../../../src/features/intern/components/activity-log-history.tsx#L227) | "Activity log" everywhere; redirect the old address. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | Medium | **No `h1`; duplicated ad-hoc header** (INT-QUEST-01). The page title is an `h2` (229), preceded by a `Badge` that repeats "Activity Log" (222-227). It does not use `InternPageHeader`, unlike Leaderboard, Leave, Tasks, Team, Timesheet and Monthly Review. | Replace lines 216-235 with `<InternPageHeader icon={History} title="Activity log" description="Your timesheets, monthly reviews and completed tasks. Open an entry to see remarks or edit a rejected one." />` and drop the badge. | File changed since; recheck when you fix it |
| 4 | Medium | **"Quest" vs "Activity" vs "History" naming** (INT-QUEST-02). Route `/quest-log`, component `QuestLogHistory`, empty states "No quests logged yet." / "No matching quests found." ([`activity-log-history.tsx:410-412`](../../../src/features/intern/components/activity-log-history.tsx#L410)), and the placeholder "Search by quest or description…" (247). The title is "Activity Log" and the entry button is "View History". | Use "activity" throughout ("No activity yet", "Search activity…"). Label the home button "View full activity log". Consider renaming the route to `/dashboard/intern/activity`, with a redirect from `quest-log` for notification links and tour steps ([`intern.ts:215`](../../../src/features/tour/steps/pages/intern.ts#L215)). | File changed since; recheck when you fix it |
| 5 | Medium | **Two table and pagination systems on one page** (INT-QUEST-03). The activity table uses shadcn `Table` inside a `Card` with rounded-full Prev/Next buttons and centred "Page x of y" ([`activity-log-history.tsx:326-447`](../../../src/features/intern/components/activity-log-history.tsx#L326)). Karma History uses `components/dashboard/table/Table` + `THead` + `Pagination` with "Showing x to y" text ([`karma-history.tsx:66-87`](../../../src/features/intern/components/karma-history.tsx#L66)). | Use one table component and the shared `Pagination` for both. Or move Karma History into a `Tabs` pair ("Submissions" \| "Karma earned") so only one table shows at a time. | File changed since; recheck when you fix it |
| 6 | Medium | **"Completed" filter returns rows badged "Pending"** (INT-QUEST-04). The status filter matches `activity.status === "COMPLETED"` ([`activity-log-history.tsx:194-195`](../../../src/features/intern/components/activity-log-history.tsx#L194)), but `getActivityStatusBadge` renders unverified completed tasks as **"Pending"** ([`activity-detail-dialog.tsx:140-152`](../../../src/features/intern/components/activity-detail-dialog.tsx#L140)). | Label unverified tasks "Awaiting verification" and add that as a filter option. Or make the filter use the displayed status. | File changed since; recheck when you fix it |
| 7 | Medium | **Switching to "Timesheets" blanks the whole page** (INT-QUEST-05). Choosing the Timesheets type enables a new query. `isLoading = isPagedLoading` then returns an 80vh spinner for the entire page, filters included ([`activity-log-history.tsx:131-141`](../../../src/features/intern/components/activity-log-history.tsx#L131)). | Keep the header and filters mounted and show `Skeleton` rows inside the table while loading. | File changed since; recheck when you fix it |
| 8 | Medium | **Errors in the main table are shown as "no quests"** (INT-QUEST-06). The three activity queries read only `isLoading` (100-123). On failure the table says "No quests logged yet." (410-412). The Karma History section on the same page does handle errors (`QueryErrorState`, [`karma-history.tsx:58-64`](../../../src/features/intern/components/karma-history.tsx#L58)). | Show `QueryErrorState` with retry when any of the three queries `isError`, matching Karma History. | File changed since; recheck when you fix it |
| 9 | Low | **Timesheet search requires a typed ISO date** (INT-QUEST-07). In Timesheets mode the placeholder says "Search by date (YYYY-MM-DD) or status…" ([`activity-log-history.tsx:244-248`](../../../src/features/intern/components/activity-log-history.tsx#L244)). | Add a month `Select` or a date-range picker in Timesheets mode, plus a status `Select` (Submitted/Missing), in place of free-text date search. | File changed since; recheck when you fix it |
| 10 | Low | **Same icon for every activity type; faint placeholder text** (INT-QUEST-08). Every row shows a `Calendar` icon ([`activity-log-history.tsx:364`](../../../src/features/intern/components/activity-log-history.tsx#L364)), so the type is only implied by the title text. "No description provided." is `italic text-muted-foreground/40` (386-388), well below 4.5:1. | Use `Clock` for timesheets, `LineChart` for reviews and `CheckCircle2` for tasks (matching the home tiles), with an sr-only type label. Use plain `text-muted-foreground` for the placeholder, or "—". | File changed since; recheck when you fix it |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 11 | Low | **Page reset lags behind search filtering** (INT-QUEST-B1). Filtering uses the raw `searchQuery` ([`activity-log-history.tsx:184-187`](../../../src/features/intern/components/activity-log-history.tsx#L184)), but the page reset runs on `debouncedSearch` (92, 127-129). For ~400ms the table slices page 3 of a now-shorter list and shows "No matching quests found." with "Page 3 of 1", then corrects itself. | Results restart at page 1 immediately. | Rechecked in today's code: still there |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 4-column table. Description truncated at `max-w-xs`. Fine. |
| Tablet 768×1024 | Filters in one row from `sm`. Search `max-w-md` plus two 176px selects fit. |
| Mobile 390×844 | Description column hidden (`hidden md:table-cell`, 339). The Submitted column keeps a long `weekday, month day, year, hh:mm` string with `whitespace-nowrap` (41-48, 381), which forces horizontal scroll with no visible scrollbar ([DS-01](../shared/design-direction.md)). Karma History (legacy Table, 4 columns + hidden serial) also scrolls. |

Recommended: on mobile, show the date under the title (like the home widget, [`activity-log.tsx:168-170`](../../../src/features/intern/components/activity-log.tsx#L168)) and drop the Submitted column.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| `<tr role="button" tabIndex=0>` overrides row semantics | 349-361 | Medium | Plain `tr`; make the title a `<button>` that opens the dialog |
| Search input and both Selects have no labels (placeholder only) | 243-252, 263, 292 | Medium | `aria-label="Search activity"`, `aria-label="Activity type"`, `aria-label="Status"` ([DS-15](../shared/forms.md)) |
| Status chips: success/warning text on tint | activity-detail-dialog.tsx:124-161 | Medium | See [DS-05](../shared/buttons-and-colour.md) |
| Pagination result change not announced | 420-447 | Low | `aria-live="polite"` on "Page x of y" |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Activity details | Timesheet, leave, task and review layouts in one dialog | Same content in a sheet |

**Drawn above:** Monthly review, November; Contrast report; Edit timesheet, 24 Dec.

## Table, modal, sheet or page?

**Timeline** grouped by day, paged, with details in a **sheet**.

## Data and images kept

Nothing is removed. Entries with title, hashtag, source (task verified, task appraised, daily log, monthly review), karma and date; karma waiting for appraisal with task, hashtag, amount and date submitted; your submissions with remarks.

## Field check

49 of the 52 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Karma History.

## Components

- **Reuse as they are:** `Table`, `Select`, `Badge`, `Sheet`, `Pagination`, `QueryErrorState`

[Back to the index](../README.md)
