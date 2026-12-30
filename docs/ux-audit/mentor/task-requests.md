# Task requests

| | |
|---|---|
| **Route** | `/dashboard/mentor/task-requests` |
| **Score today** | 5/10 |
| **How it was checked** | browser: mentor, submit dialog, then compared with the second audit you supplied |
| **Findings** | 3 high, 8 medium, 1 low |

The page is clear. The form lets a mentor type everything before a disabled Submit.

**What makes this page its own:** A rejected task shows the reviewer's reason in the row, so you fix it without opening it.

## Existing UI

**Page**

![Existing: Task requests, page](../assets/existing/mentor_mentor_task-requests.webp)

**Submit**

![Existing: Task requests, submit](../assets/existing/mentor_mentor_task-requests.modal1.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Task requests](../assets/proposed/mentor_task-requests.light.webp)

### Dark theme

![Proposed, dark: Task requests](../assets/proposed/mentor_task-requests.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No task requests yet | Suggest a task your mentees should do. | Submit Task |
| No group | You need an interest group first | Ask an admin to assign you to one. | See interest groups |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | A mentor with no group can complete the form but not send it. | Seen | Show the message instead of the form. |
| 2 | Medium | The menu says "Task Requests", the page says "My Tasks". | Seen | Task Requests. |
| 3 | Medium | "Usage Count" is unexplained. | Seen | "How many times can one learner do this?" |
| 4 | Medium | "Contact your admin" gives no name or link. | Seen | Link to choosing interest groups. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | High | **Ungated page with an active "Submit Task"; the blocker is only inside the dialog and points to the wrong fix** (MENT-TR-01). The nav row is locked, but the page renders fully and "Submit Task" opens the form. The dialog then shows a yellow banner, "You must be assigned to an Interest Group before submitting tasks. Contact your admin to get assigned." ([`task-requests-page.tsx:242`](../../../src/features/mentor/task-requests/components/task-requests-page.tsx#L242)), above an otherwise editable form. The IG select shows "No results found", Type and Level are empty, and Submit is disabled. For a mentor whose application is still pending, the real next step is the application, not contacting an admin. | Gate the page ([Mentor home and application](../mentor/home.md)). In the dialog, show state-aware copy from `MentorAccessNotice` and don't render the form when no IG is available. | The cited code is unchanged |
| 6 | High | **Edit/Delete icon buttons have no accessible name** (MENT-TR-04). `Edit2` and `Trash2` `size="icon"` buttons carry only a tooltip ([`task-requests-page.tsx:673-707`](../../../src/features/mentor/task-requests/components/task-requests-page.tsx#L673)). | `aria-label="Edit {task title}"` / `"Delete {task title}"`, or `RowActionButton`. | The cited code is unchanged |
| 7 | Medium | **One page, three names** (MENT-TR-02). Sidebar "Task Requests", document title "Task Requests \| μLearn", h1 "My Tasks" ([`task-requests-page.tsx:746`](../../../src/features/mentor/task-requests/components/task-requests-page.tsx#L746)), tab "All Tasks", button "Submit Task", dialog "Submit New Task", empty state "No task requests found". | Name it "Proposed tasks" everywhere (nav, title, h1), with the button "Propose a task" and the empty state "You haven't proposed any tasks yet." | The cited code is unchanged |
| 8 | Medium | **Failed requests render as "No task requests found"** (MENT-TR-03). All four `useMentorTasks` queries are read for `data`/`isLoading` only ([`task-requests-page.tsx:727-736`](../../../src/features/mentor/task-requests/components/task-requests-page.tsx#L727)). All return 403, and the page says "There are currently no task requests in this status category." ([DS-19](../shared/states.md)). | Gate on 403, use `QueryErrorState` on other errors, and fetch with one query driven by the active tab. | The cited code is unchanged |
| 9 | Medium | **Clickable rows aren't keyboard-operable** (MENT-TR-05). `onRowClick` opens the task detail dialog ([`task-requests-page.tsx:597-600`](../../../src/features/mentor/task-requests/components/task-requests-page.tsx#L597)). The shared table attaches it as `<tr onClick>` with only `cursor-pointer` ([`Table.tsx:170-175`](../../../src/components/dashboard/table/Table.tsx#L170)): no `tabIndex`, no role, no key handler. This is the row-level version of [DS-17](../shared/app-shell.md). | Make the title cell a `<button>` or link that opens the dialog, and keep row click as a mouse shortcut. Fix this once in `Table.tsx` for every `onRowClick` user. | The cited code is unchanged |
| 10 | Medium | **Rejection reason truncated to 140px; full text only on hover** (MENT-TR-06). The reason renders as `<p class="max-w-[140px] truncate …">` inside a tooltip trigger ([`task-requests-page.tsx:637-648`](../../../src/features/mentor/task-requests/components/task-requests-page.tsx#L637)). A `<p>` isn't focusable, so keyboard and touch users can't open the tooltip. | Show the full reason in the detail dialog and as a line under the title in the Rejected tab, with an "Edit & resubmit" button. | The cited code is unchanged |
| 11 | Low | **Form fields use internal jargon (Karma Points, Usage Count, Level "None")** (MENT-TR-07). "Karma Points" defaults to 100 and "Usage Count" to 1, with no help text explaining what either controls. | Add `FormDescription` lines: "Karma learners earn on completion (admin may adjust)" and "How many times one learner can complete this task". | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 12 | Medium | **Only the first server page of tasks is ever shown** (MENT-TR-B1). `useMentorTasks({})` passes no page params ([`task-requests-page.tsx:727`](../../../src/features/mentor/task-requests/components/task-requests-page.tsx#L727)), and the table is rendered with `page={1}` / `perPage={tasks.length}` and no pagination child (`:591-595`, `:710-711`). If the endpoint paginates, later tasks are unreachable. The Pending badge count is `pendingResult.data.length` (`:738`), so it is per page as well. | Pagination or infinite scroll. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Fine. |
| Tablet 768×1024 | Fine; full sidebar ([DS-16](../shared/app-shell.md)). |
| Mobile 390×844 | Subtitle wraps beside the CTA into three short lines; tabs fit. A populated 5-column table + actions will need cards ([DS-14](../shared/tables.md)). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Dialog banner text is amber on pale yellow ([DS-05](../shared/buttons-and-colour.md) family); measured visually only | submit-dialog screenshot | Low | Use warning tokens with ≥4.5:1 |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Submit New Task | Eight fields | Sheet |

**Drawn above:** Submit New Task; Refactor a messy component.

## Table, modal, sheet or page?

Paged **table**. Submit Task is a **sheet**; the row opens the full request.

## Data and images kept

Nothing is removed. All, Pending, Approved, Rejected; task, IG, karma, status, submitted; form: title, hashtag, group, karma, type, level, usage count, description.

## Field check

20 of the 25 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** None; My Tasks; Task Details; Requested By; Requested At.

## Components

- **Reuse as they are:** `Tabs`, `Table`, `Sheet`, `Alert`, `Badge`, `StateDisplay`

[Back to the index](../README.md)
