# Intern tasks

| | |
|---|---|
| **Route** | `/dashboard/intern/tasks` |
| **Score today** | 4/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 4 high, 7 medium, 1 low |

Shows the first 20 tasks and stops, with no sign that more exist.

**What makes this page its own:** Your work moves left to right across the real task states, and a late card says so before its title.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Intern tasks, laptop](../assets/existing/code_intern_tasks.webp)

**Phone**

![Existing: Intern tasks, phone](../assets/existing/code_intern_tasks-phone.webp)

**Dialog: Edit submission**

![Existing: Intern tasks, dialog: edit submission](../assets/existing/code_intern_tasks.modal-edit-submission.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Intern tasks](../assets/proposed/intern_tasks.light.webp)

### Dark theme

![Proposed, dark: Intern tasks](../assets/proposed/intern_tasks.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No tasks assigned to you | Your Lead assigns work here. | View my team |
| Sent back | Your Lead sent this back | "Add the two error states." Fix it and submit again. | Edit submission |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Only the first page loads and there is no pagination. | [`intern-task-client.tsx:41`](../../../src/app/%28dashboard%29/dashboard/intern/tasks/intern-task-client.tsx#L41) | `Pagination`. |
| 2 | High | No error state. | [`intern-task-client.tsx:178`](../../../src/app/%28dashboard%29/dashboard/intern/tasks/intern-task-client.tsx#L178) | `QueryErrorState`. |
| 3 | Medium | "View your assigned guild duties". | [`intern-task-client.tsx:78`](../../../src/app/%28dashboard%29/dashboard/intern/tasks/intern-task-client.tsx#L78). Also in the second audit (INT-TASKS-07) | "Tasks assigned to you". |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **Task cards cannot be opened with the keyboard** (INT-TASKS-01). The whole `Card` (a `div`) has `onClick={() => setSelectedTask(task)}`, with no `role`, `tabIndex` or key handler ([`intern-task-client.tsx:164-169`](../../../src/app/%28dashboard%29/dashboard/intern/tasks/intern-task-client.tsx#L164)). | Make the card title a `<button>` (or `Link` to `?task=id`) that opens the dialog, using the CSS "stretched link" pattern (`after:absolute after:inset-0`) so the whole card stays clickable. Keep the Select above it with `relative z-10`. | Rechecked in today's code: still there |
| 5 | Medium | **Status is only an editable dropdown, with a confusing option set** (INT-TASKS-02). Each card's only status display is a `Select` offering In Review / In Progress / Completed / On Hold, with "In Review" first ([`intern-task-client.tsx:199-241`](../../../src/app/%28dashboard%29/dashboard/intern/tasks/intern-task-client.tsx#L199)). Any other backend status (e.g. TODO) renders the placeholder "TODO" (200-209, 219) and cannot be selected back. The same Select is repeated in the dialog ([`task-detail-dialog.tsx:158-200`](../../../src/app/%28dashboard%29/dashboard/intern/tasks/components/task-detail-dialog.tsx#L158)). | Show a read-only status `Badge` on each card. Put status changes in the dialog as explicit next-step buttons: "Start" (→ In Progress), "Put on hold", "Submit for review" (opens the deliverable step). Order options in workflow order: To do → In progress → On hold → In review → Completed. | File changed since; recheck when you fix it |
| 6 | Medium | **Status changes commit instantly; all cards freeze during any update** (INT-TASKS-03). Selecting any status other than Completed calls the mutation straight away ([`intern-task-client.tsx:51-61`](../../../src/app/%28dashboard%29/dashboard/intern/tasks/intern-task-client.tsx#L51)). While it runs, **every** card's Select is disabled (`disabled={updateStatusMutation.isPending}`, 216) with no per-card spinner. | Disable only the card being updated (`variables.id === task.id`) and show a `Spinner` in its trigger. Offer an "Undo" action in the success toast. | File changed since; recheck when you fix it |
| 7 | Medium | **Deadline lacks year and overdue state** (INT-TASKS-04). The card deadline shows only "Jan 12" in muted mono text ([`intern-task-client.tsx:172-179`](../../../src/app/%28dashboard%29/dashboard/intern/tasks/intern-task-client.tsx#L172)). There is no overdue or due-soon styling, although the timesheet page receives `is_overdue` for the same tasks ([`intern-timesheet-client.tsx:491-495`](../../../src/app/%28dashboard%29/dashboard/intern/timesheet/intern-timesheet-client.tsx#L491)). Cards are not sorted by deadline. | Show "Due 12 Jan" with the year when it differs from the current year. Add a destructive-outline "Overdue" badge (with text, not colour alone) and a "Due in 2 days" warning. Sort by deadline ascending by default. | File changed since; recheck when you fix it |
| 8 | Medium | **Deliverable URL errors appear only as toasts; Enter does not submit** (INT-TASKS-05). Empty or invalid URLs trigger `toast.error` ([`intern-task-client.tsx:64-79`](../../../src/app/%28dashboard%29/dashboard/intern/tasks/intern-task-client.tsx#L64)). The dialog has a proper `<label htmlFor>` but no `<form>`, so pressing Enter does nothing, and the input's `required`/`pattern` never validate ([`submit-deliverable-dialog.tsx:46-90`](../../../src/app/%28dashboard%29/dashboard/intern/tasks/components/submit-deliverable-dialog.tsx#L46)). | Wrap the dialog body in `<form onSubmit>`. Show the error under the input with `aria-invalid` + `aria-describedby`. Keep the button disabled until the URL parses. | File changed since; recheck when you fix it |
| 9 | Medium | **API errors look like "no tasks"** (INT-TASKS-06). Only `isLoading` is read ([`intern-task-client.tsx:34-38,`](../../../src/app/%28dashboard%29/dashboard/intern/tasks/intern-task-client.tsx#L34)). On failure `tasks = []`, which renders `StateDisplay variant="no-tasks"` (256). | On `isError`, render `StateDisplay variant="error"` (or `InlineErrorFallback`) with `onRetry={refetch}`. | File changed since; recheck when you fix it |
| 10 | Low | **Detail dialog: duplicated karma, raw enums, words broken mid-word** (INT-TASKS-08). Karma appears both as a header badge and as a grid tile ([`task-detail-dialog.tsx:61-66,`](../../../src/app/%28dashboard%29/dashboard/intern/tasks/components/task-detail-dialog.tsx#L61)). Complexity and category print raw values (51, 71). The title and description use `break-all` (43, 92). `DialogDescription` is `hidden` (80-82). | Use `break-words` (`overflow-wrap:anywhere`) instead of `break-all`. Remove the karma badge. Map enums to labels. Use `sr-only` instead of `hidden` for the description so it is still read. | File changed since; recheck when you fix it |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 11 | High | **Only the first 20 tasks are ever shown (no pagination)** (INT-TASKS-B1). The query uses `page` + `perPage: 20` ([`intern-task-client.tsx:31-38`](../../../src/app/%28dashboard%29/dashboard/intern/tasks/intern-task-client.tsx#L31)), but `setPage` is only ever called with `1` (120), and no pagination control is rendered. Tasks 21+ cannot be reached. | Pagination or infinite scroll reaches every task. | Rechecked in today's code: still there |
| 12 | Medium | **Status filter only filters the current 20 rows** (INT-TASKS-B2). The filter runs on the client over the fetched page only (`tasks.filter`, [`intern-task-client.tsx:46-49`](../../../src/app/%28dashboard%29/dashboard/intern/tasks/intern-task-client.tsx#L46)). Completed tasks outside the first 20 never appear, and the empty state can show although matches exist. | All completed tasks. | Rechecked in today's code: still there |

**Fixed since the second audit:** Detail dialog shows the new status before the server confirms it (INT-TASKS-B3); Submission link validated trimmed but sent untrimmed (INT-TASKS-B4).

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 3-column grid. Cards are tall relative to content (title + hashtag + one Select). |
| Tablet 768×1024 | 2 columns. The filter bar is one row from `sm`. |
| Mobile 390×844 | 1 column. Status Select `h-8` (32px, [DS-09](../shared/forms.md)) next to the card's tap area makes mis-taps likely (INT-TASKS-03). Dialogs have `max-w-[calc(100%-2rem)]`. The detail body scrolls (`max-h-[calc(80vh-10rem)]`, task-detail-dialog.tsx:85) with no scrollbar ([DS-01](../shared/design-direction.md)), and the description has a nested scroll box (91). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Status Selects have no accessible name | intern-task-client.tsx:218; task-detail-dialog.tsx:180 | Medium | `aria-label="Status for {title}"` / `aria-labelledby` the "Task Status" `h4` |
| Search input and filter Select placeholder-only | intern-task-client.tsx:115-128 | Medium | `aria-label="Search tasks"`, `aria-label="Filter by status"` ([DS-15](../shared/forms.md)) |
| Nested scroll regions in dialog | task-detail-dialog.tsx:85, 91 | Low | Single scroll container |
| `DialogDescription` with `hidden` (removed from AT) | task-detail-dialog.tsx:80 | Low | `sr-only` |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Submit work / update status | Dialogs with complexity questions | Sheet: details, questions, submit |

**Drawn above:** Audit icon buttons; Submit task: Audit icon buttons; Keyboard map: appraisal; Contrast report: review trail.

## Table, modal, sheet or page?

**Lanes** by status, with the current **table** as a list view, both paged. A task opens in a **sheet**; submit stays a **dialog**.

## Data and images kept

Nothing is removed. Search, status filter; title, category, hashtag, complexity, karma, deadline, team, status, description, what done looks like, submission link, reason for the delay, remark, appraisal result, days late.

## Field check

21 of the 22 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Nothing submitted yet.

## Components

- **Reuse as they are:** `Table`, `SearchBar`, `Select`, `Badge`, `Sheet`, `Pagination`, `QueryErrorState`
- **New shared component:** `Lanes` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
