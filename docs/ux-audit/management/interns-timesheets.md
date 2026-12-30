# Timesheets

| | |
|---|---|
| **Route** | `/dashboard/management/manage-interns/timesheets` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 9 medium, 4 low |

Three related lists (timesheets, monthly reviews, missing reports) with long text squeezed into columns.

**What makes this page its own:** Daily logs count the moment they're sent, so this page is for feedback, not for a pile of approvals.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Timesheets, laptop](../assets/existing/code_management_interns-timesheets.webp)

**Phone**

![Existing: Timesheets, phone](../assets/existing/code_management_interns-timesheets-phone.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Timesheets](../assets/proposed/management_interns-timesheets.light.webp)

### Dark theme

![Proposed, dark: Timesheets](../assets/proposed/management_interns-timesheets.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Nothing sent | No timesheets for this date | Pick another day or see who is missing. | Missing |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | No error state. | [`timesheets-client.tsx:197`](../../../src/app/%28dashboard%29/dashboard/management/manage-interns/timesheets/timesheets-client.tsx#L197) | `QueryErrorState`. |
| 2 | Medium | Descriptions are cut in the table and must be opened one by one. | [`timesheets-client.tsx:307`](../../../src/app/%28dashboard%29/dashboard/management/manage-interns/timesheets/timesheets-client.tsx#L307) | Two lines in the row, full text in the sheet with Next. |
| 3 | Medium | Missing reports, the list that needs action, comes last. | [`missing-reports.tsx`](../../../src/app/%28dashboard%29/dashboard/management/manage-interns/timesheets/components/missing-reports.tsx) | Put its count on the tab. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **Ad-hoc header (`h2`, Trophy icon) and no back navigation** (MGT-INT-TS-01). `<h2 className="text-2xl …"><Trophy className="w-10 h-10"/>Timesheets &amp; Reviews</h2>` (`timesheets-client.tsx:358-361`); no `h1`/`PageHeader` ([DS-03](../shared/design-direction.md)); no link back to Manage Interns. | `PageHeader title="Timesheets & reviews"` + the shared intern sub-nav (MGT-INT-02). | The cited code is unchanged |
| 5 | Medium | **View switchers are plain buttons, nested two levels deep, not in the URL** (MGT-INT-TS-02). "Daily Logs / Monthly Reviews / Missing" are three `Button`s toggling `variant` (`:368-396`) with no `role="tablist"`/`aria-selected`/`aria-pressed`. Inside Missing, a second identical switch "Timesheets / Monthly Reviews" appears (`missing-reports.tsx:182-200`). State is local (`:113`), not `?view=`. | Use shadcn `Tabs` (or the underline tablist from Role Verification) with URL state: `Daily logs \| Monthly reviews \| Missing timesheets \| Missing monthly reviews` — flattening the nested switch into one level. | The cited code is unchanged |
| 6 | Medium | **Two overlapping search inputs, both placeholder-only** (MGT-INT-TS-03). "Search by Name or MUID..." (`:407-419`) and a separate "Exact MUID" input (`:424-432`) sit side by side; neither has a label ([DS-15](../shared/forms.md)). | Drop "Exact MUID" from the UI (or move it under a "More filters" popover labelled "Exact MUID match"); add `aria-label`s. | From the second audit |
| 7 | Medium | **Monthly review queue doesn't open on Pending** (MGT-INT-TS-04). Default view is DAILY (`:113`) and monthly `statusFilter` defaults to `ALL` (`:114`); no pending count anywhere. | Show a count badge on the "Monthly reviews" tab and default its status filter to Pending. | From the second audit |
| 8 | Medium | **Review dialog: note fields labelled by `span`, jargon, hand-styled decision buttons** (MGT-INT-TS-05). "Review Note" / "Review Notes / Feedback" are `<span>`s, not `Label`s, and the `Textarea`s have no `id`/`aria-label` (`review-detail-dialog.tsx:215-228`, `:371-384`). The read-only note is titled "Council Review Note" (`:390`). Approve/Reject are outline buttons with custom `hover:text-white` classes (`:497-509`); reject needs no reason. | `Label htmlFor` + `id`; "Reviewer's note"; `Button` default/destructive variants; require a note on Reject. | File changed since; recheck when you fix it |
| 9 | Low | **Daily "Review Note" column shows a green "Noted" badge** (MGT-INT-TS-06). Any non-empty note renders `<Badge className="text-success …"><CheckCircle2/> Noted</Badge>` (`timesheets-client.tsx:249-264`). | Neutral `MessageSquare` icon + "Has note" in muted text, or show the first 40 chars of the note. | The cited code is unchanged |
| 10 | Low | **Missing view: export controls below the table, raw error text, future year option** (MGT-INT-TS-07). Range export (From/To + Export CSV) is placed after the paginated table (`missing-reports.tsx:349-397`); errors render as bold raw `query.error.message` (`:304-308`) instead of `InlineErrorFallback` ([DS-11](../shared/states.md)); year options include next year (`:173-177`). Filter selects are unlabeled except the date (`:216`). | Move export into the toolbar as "Export CSV ▾" opening a small range popover; use `InlineErrorFallback`; limit years to current and previous. | The cited code is unchanged |
| 11 | Low | **Colour-coded status filter text and `font-bold` inputs** (MGT-INT-TS-08). Status trigger and options are tinted `text-warning/success/destructive` (`timesheets-client.tsx:58-63`, `:519-548`, [DS-05](../shared/buttons-and-colour.md)); search/MUID inputs use `font-bold` (`:418`, `:431`). | Neutral text, normal weight; colour belongs in the row badges only. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 12 | Medium | **A failed approve/reject closes the dialog and discards the typed note** (MGT-INT-TS-B1). `reviewMutation.mutate(…, { onSettled: onClose })` (`review-detail-dialog.tsx:438-442`) closes on error too; the note state is reset on reopen (`:425-431`). - Fix: use `onSuccess: onClose`. | Dialog stays open with the note so the reviewer can retry (the hook already toasts the error). | Rechecked in today's code: still there |
| 13 | Medium | **Daily/monthly list API errors render as an empty table** (MGT-INT-TS-B2). Only `data`/`isLoading` are read (`timesheets-client.tsx:158-188`); `Table` shows "No data to display" ([DS-11](../shared/states.md)). (The Missing view does show the error.) | Error state. | The cited code is unchanged |
| 14 | Low | **An existing daily review note cannot be cleared** (MGT-INT-TS-B3). `canSaveNote` requires `reviewNote.trim().length > 0` (`review-detail-dialog.tsx:433-436`), so Save stays disabled. | Save clears the note. | Rechecked in today's code: still there |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Monthly view puts search + MUID + team + checkbox + year + month + status in one `lg:flex-row` — crowded but fits. |
| Tablet 768×1024 | Filters stack into three groups with fixed widths (`sm:w-44/28/36/40`); table scrolls horizontally with hidden scrollbar ([DS-01](../shared/design-direction.md), [DS-14](../shared/tables.md)). |
| Mobile 390×844 | Up to eight full-width controls stacked before the table (~600 px of filters); switcher buttons wrap; description column `max-w-xs truncate` with `title` only. |

Recommended: collapse secondary filters (MUID, year/month, include former) into a "Filters" sheet on mobile; card rows under `md`.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Sort header not keyboard-operable | `timesheets-client.tsx:594-601` | Medium | See MGT-INT-04 |

## Modals and sheets

**Drawn above:** Daily Timesheet: Kiran Das, 30 Dec; Evaluate Monthly Review: Kiran Das; Export daily logs; Revert this approval?.

## Table, modal, sheet or page?

**Tabs** with paged **tables**. A log or review opens in a **sheet**; export range in a **dialog**; revert uses `ConfirmDialog`.

## Data and images kept

Nothing is removed. Daily Logs (intern, team, hours, description, tasks, blockers, end of day note, edit reason, review note, missing, on leave); Monthly Reviews (rating, summary, tasks completed, leave days, learnings, challenges, plan, suggestions, status, note, revert); search, team, exact MUID, include former, year, month, status, export ranges.

## Field check

45 of the 46 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** .

## Components

- **Reuse as they are:** `Tabs`, `Table`, `Sheet`, `Textarea`, `Badge`, `QueryErrorState`

[Back to the index](../README.md)
