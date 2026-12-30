# Task verification

| | |
|---|---|
| **Route** | `/dashboard/management/tasks/task-verification` |
| **Score today** | 7/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 4 medium, 3 low |

The review dialog is thoughtful: it asks for the right things. The queue around it needs an error state.

**Keep:** The review dialog with approve, request changes and reject.

**What makes this page its own:** Read, decide, next. The karma being asked for is the largest thing on the page.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Task verification, laptop](../assets/existing/code_management_tasks-verification.webp)

**Phone**

![Existing: Task verification, phone](../assets/existing/code_management_tasks-verification-phone.webp)

**Dialog: Approve Task**

![Existing: Task verification, dialog: approve task](../assets/existing/code_management_tasks-verification.modal-approve-task.webp)

**Dialog: Reject Task**

![Existing: Task verification, dialog: reject task](../assets/existing/code_management_tasks-verification.modal-reject-task.webp)

**Dialog: Request Changes**

![Existing: Task verification, dialog: request changes](../assets/existing/code_management_tasks-verification.modal-request-changes.webp)

**Dialog: Task Audit History**

![Existing: Task verification, dialog: task audit history](../assets/existing/code_management_tasks-verification.modal-view-audit-history.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Task verification](../assets/proposed/management_tasks-verification.light.webp)

### Dark theme

![Proposed, dark: Task verification](../assets/proposed/management_tasks-verification.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| All clear | No tasks waiting | Mentors and companies send new ones here. | Tasks |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Failures look like an empty queue. | [`task-verification-table.tsx:43`](../../../src/features/tasks/components/task-verification/task-verification-table.tsx#L43) | `QueryErrorState`. |
| 2 | Medium | After each decision you return to the list. | [`task-review-dialog.tsx:58`](../../../src/features/tasks/components/task-verification/task-review-dialog.tsx#L58) | "Approve and next". |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | Medium | **Action column is useless outside the Pending tab, and its tooltips never show** (MGT-TASKS-VER-01). On Approved / Changes requested / Rejected tabs every row still renders three action buttons, all `disabled` ([`task-verification-table.tsx:177,189,214,235`](../../../src/features/tasks/components/task-verification/task-verification-table.tsx#L177)). The explanatory tooltip "Already reviewed: …" ([`task-verification-table.tsx:196-198`](../../../src/features/tasks/components/task-verification/task-verification-table.tsx#L196)) is attached to a disabled button; `TabsTrigger`/`Button` disabled styles use `disabled:pointer-events-none`, so hover never reaches the tooltip trigger. | Render the Action column only when `status === "pending"` (pass `action={status === "pending"}` to `THead` and omit `customActionRender`). On other tabs show "Reviewed by / on" and the reason instead. | File changed since; recheck when you fix it |
| 4 | Medium | **The queue shows too little to triage; reviewer must open each row** (MGT-TASKS-VER-03). Columns are Title, Hashtag, Karma, Submitter, Role, Status ([`task-verification-table.tsx:40-47`](../../../src/features/tasks/components/task-verification/task-verification-table.tsx#L40)) — no submitted date, no interest group, no type. The only way to see the description is to click Approve/Request changes/Reject; there is no neutral "View" action, and rows are not clickable. | Columns: Title (+hashtag sub-line), Interest group, Karma, Submitter (+Mentor/Company chip), Submitted (relative, sortable, default oldest first). Make the title a button that opens a read-only review drawer with the three actions in its footer. | File changed since; recheck when you fix it |
| 5 | Medium | **Review dialog shows raw markdown and omits key config** (MGT-TASKS-VER-04). Description is printed with `whitespace-pre-wrap` ([`task-review-dialog.tsx:137-139`](../../../src/features/tasks/components/task-verification/task-review-dialog.tsx#L137)) though tasks are authored with `MarkdownEditor` ([`task-form.tsx:465`](../../../src/features/tasks/components/task-form.tsx#L465)), so reviewers see `**`, `#`, links as text. Only Karma, Type, IG and Requested By are shown ([`task-review-dialog.tsx:142-173`](../../../src/features/tasks/components/task-verification/task-review-dialog.tsx#L142)) — not level, usage count, bonus or event. | Render the description with the project's markdown renderer (the one used on the public task page); add a compact definition list for level, usage count, bonus and event if the API returns them. | File changed since; recheck when you fix it |
| 6 | Low | **Status column duplicates the tab; Pending and Changes requested share one colour** (MGT-TASKS-VER-02). Each tab is one status, yet every row shows a Status badge ([`task-verification-table.tsx:46,250-258`](../../../src/features/tasks/components/task-verification/task-verification-table.tsx#L46)). `pending` and `changes_requested` both use `text-warning bg-warning/10` ([`task-verification-table.tsx:27-30`](../../../src/features/tasks/components/task-verification/task-verification-table.tsx#L27)) — warning text on a 10% tint is the low-contrast pattern in [DS-05](../shared/buttons-and-colour.md). | Drop the Status column (the tab says it); put the count in each tab label instead ("Pending (12)"). | File changed since; recheck when you fix it |
| 7 | Low | **Submitter filter lives apart from the table toolbar** (MGT-TASKS-VER-05). The submitter `Select` is in the page header ([`task-verification-view.tsx:33-52`](../../../src/features/tasks/components/task-verification/task-verification-view.tsx#L33)), above the tabs, while search/rows/export are inside each tab's `TableTop` ([`task-verification-table.tsx:148-165`](../../../src/features/tasks/components/task-verification/task-verification-table.tsx#L148)). The Select has no label; its placeholder "Filter by Submitter..." never shows because the value defaults to "all". | Move the Select into the toolbar next to search with `aria-label="Submitter"`; or replace it with a segmented control "All · Mentors · Companies". | File changed since; recheck when you fix it |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 8 | Low | **Changing sort keeps the current page** (MGT-TASKS-VER-B2). `handleSort` only updates `sort` ([`task-verification-table.tsx:81-89`](../../../src/features/tasks/components/task-verification/task-verification-table.tsx#L81)); the user lands mid-list in the new ordering. | Jump to page 1 of the new order (as Tasks List does, [`tasks-view.tsx:154-157`](../../../src/features/tasks/components/tasks-view.tsx#L154)). | Rechecked in today's code: still there |

**Fixed since the second audit:** "Mentors only"/"Companies only" filter runs on the current page only, and can hide pagination (MGT-TASKS-VER-B1).

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 8 columns incl. Sl.no and Action; fine. |
| Tablet 768×1024 | Header stacks filter beside title (`sm:flex-row`); fine. |
| Mobile 390×844 | Four non-wrapping tab triggers ("Changes requested" is `whitespace-nowrap`) in a `w-fit` `TabsList` ([`tabs.tsx:29`](../../../src/components/ui/tabs.tsx#L29), [`task-verification-view.tsx:60-85`](../../../src/features/tasks/components/task-verification/task-verification-view.tsx#L60)) likely exceed ~358px of content width — Needs further verification. Table scrolls horizontally ([DS-14](../shared/tables.md)). Review dialog has `max-h-[90vh]` with an inner scroll ([`task-review-dialog.tsx:114,127`](../../../src/features/tasks/components/task-verification/task-review-dialog.tsx#L114)) — good; its `grid-cols-2` meta grid is fine for short values. |

Recommended: make the TabsList `w-full overflow-x-auto` or shorten to "Changes".

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Sort buttons unnamed / no `aria-sort` | [`Thead.tsx:43-51`](../../../src/components/dashboard/table/Thead.tsx#L43) | Medium | See MGT-TASKS-LIST-05 |
| Good: icon actions have `aria-label`s and the reason field uses `FormMessage` | [`task-verification-table.tsx:190,215,235`](../../../src/features/tasks/components/task-verification/task-verification-table.tsx#L190), [`task-review-dialog.tsx:183-201`](../../../src/features/tasks/components/task-verification/task-review-dialog.tsx#L183) | — | Keep |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Review task | Dialog | Same content as a sheet, with Next |

**Drawn above:** Refactor a messy component: details; Audit history.

## Table, modal, sheet or page?

**ReviewDesk** so the queue stays visible while you read.

## Data and images kept

Nothing is removed. Title, Hashtag, IG / Cluster, Karma, Submitter, Source, Submitted, Status, description, note.

## Field check

38 of the 41 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Deleted; All Actions.

## Components

- **Reuse as they are:** `Tabs`, `Table`, `Badge`, `Sheet`, `Textarea`, `QueryErrorState`
- **New shared component:** `ReviewDesk` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
