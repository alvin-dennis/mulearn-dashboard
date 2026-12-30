# Intern tasks (admin)

| | |
|---|---|
| **Route** | `/dashboard/management/manage-interns/tasks` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 7 medium, 4 low |

Everything needed is here in seven columns; assigning needs less typing.

**What makes this page its own:** Assigning work is a short path of three steps, and seven questions set the complexity instead of a guess.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Intern tasks (admin), laptop](../assets/existing/code_management_interns-tasks.webp)

**Phone**

![Existing: Intern tasks (admin), phone](../assets/existing/code_management_interns-tasks-phone.webp)

**Dialog: Assign New Task**

![Existing: Intern tasks (admin), dialog: assign new task](../assets/existing/code_management_interns-tasks.modal-assign-new-task.webp)

**Dialog: Delete task?**

![Existing: Intern tasks (admin), dialog: delete task?](../assets/existing/code_management_interns-tasks.modal-delete-task.webp)

**Dialog: Edit Task**

![Existing: Intern tasks (admin), dialog: edit task](../assets/existing/code_management_interns-tasks.modal-edit-task.webp)

**Dialog: Review a task**

![Existing: Intern tasks (admin), dialog: review a task](../assets/existing/code_management_interns-tasks.modal-review-task.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Intern tasks (admin)](../assets/proposed/management_interns-tasks.light.webp)

### Dark theme

![Proposed, dark: Intern tasks (admin)](../assets/proposed/management_interns-tasks.dark.webp)

The seven complexity questions come from the server. The one shown is a sample.

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No tasks yet | Give someone their first task. | Assign New Task |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | No error state. | [`admin-tasks-client.tsx:213`](../../../src/app/%28dashboard%29/dashboard/management/manage-interns/tasks/admin-tasks-client.tsx#L213) | `QueryErrorState`. |
| 2 | Medium | Overdue tasks look like any other. | [`admin-tasks-client.tsx:239`](../../../src/app/%28dashboard%29/dashboard/management/manage-interns/tasks/admin-tasks-client.tsx#L239) | "2 days late" in red. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | Medium | **Page name differs everywhere and collides with the main Task Hub** (MGT-INT-TASKS-01). Button on Manage Interns says "Tasks", tab title is "Intern Tasks \| Management" (`page.tsx:6`), on-page heading is "Task Management" (`admin-tasks-client.tsx:560-562`) — while Management also has a "Task Hub" for platform karma tasks. | Use "Intern tasks" in all three places, via `PageHeader title="Intern tasks"` (also fixes the missing `h1`, [DS-03](../shared/design-direction.md)). | File changed since; recheck when you fix it |
| 4 | Medium | **Review dialog shows two competing primary buttons; disabled Save has no explanation** (MGT-INT-TASKS-02). When status is COMPLETED and unverified, the footer shows a solid green "Verify & Award Karma" and a solid blue "Save Review" side by side (`review-task-dialog.tsx:250-293`). "Save Review" is silently disabled when status is IN_PROGRESS/ON_HOLD and the remark is empty (`:274-281`). Both use raw `text-white` on `bg-success`/`bg-brand-blue` (`:259`, `:284`). | When COMPLETED + unverified, make "Verify & award karma" the only primary and demote "Save without verifying" to `variant="ghost"`. Mark Remark as required (`*`) for IN_PROGRESS/ON_HOLD and show inline `FormMessage` "A remark is required when sending a task back". | File changed since; recheck when you fix it |
| 5 | Medium | **Delete confirmation is a hand-rolled dialog that doesn't name the task** (MGT-INT-TASKS-03). The delete dialog lives inside `ReviewTaskDialog` (`review-task-dialog.tsx:300-340`, fed by `deleteTarget` from the page, `admin-tasks-client.tsx:757-764`) and says "Are you sure you want to delete this task?" without the title or assignee. The page already uses `ConfirmDialog` for revoke-karma (`:767-780`). | Use `ConfirmDialog variant="destructive" title="Delete task?" description={\`"${task.title}" assigned to ${task.assigned_to_name} will be deleted permanently.\`}` in the page, and remove the delete props from `ReviewTaskDialog`. | File changed since; recheck when you fix it |
| 6 | Medium | **Row action icons: `title` only, unclear review icon, mixed sizes** (MGT-INT-TASKS-04). Review / Edit / Delete are icon buttons with `title` and no `aria-label` (`admin-tasks-client.tsx:368-402`); Review uses `MessageSquareDot` (reads as "comment"), is `size="icon" … size-8` while the others are `size="icon-sm"`. | `RowActionButton` with labels "Review task", "Edit task", "Delete task"; use `ClipboardCheck` for review. | File changed since; recheck when you fix it |
| 7 | Medium | **Form labels not associated; validation only via toasts** (MGT-INT-TASKS-05). Most `Label`s in the Assign/Edit/Review dialogs have no `htmlFor` (e.g. `assign-task-dialog.tsx:245`, `:323`, `:370`, `:396`, `:433`; `edit-task-dialog.tsx:65`, `:81`, `:122-173`; `review-task-dialog.tsx:153`, `:200`, `:221`). Create validation is a single toast "Please fill in all required fields." (`admin-tasks-client.tsx:412-421`) and hashtag errors are toasts (`:427-429`) ([DS-15](../shared/forms.md)). The assignee picker is the same mouse-only custom list as Onboard (`assign-task-dialog.tsx:278-300`, see MGT-INT-07). | Move the dialogs to `react-hook-form` + `FormField`/`FormMessage` (as Mentor verify does), add `htmlFor`/`id`, swap the assignee list for the shared `Combobox`. | File changed since; recheck when you fix it |
| 8 | Low | **Search box resizes on focus and truncates its placeholder** (MGT-INT-TASKS-06). `md:w-48 focus-within:md:w-80 transition-all` (`admin-tasks-client.tsx:583`) with placeholder "Search title, status, category, intern..." (`:586`), which doesn't fit 192 px. Input has no label ([DS-15](../shared/forms.md)). | Fixed `md:w-80`, `aria-label="Search tasks"`, placeholder "Search tasks". | File changed since; recheck when you fix it |
| 9 | Low | **Result count disappears with one page; double loading spinner** (MGT-INT-TASKS-07). Pagination (incl. "Showing x to y out of N") renders only when `totalPages > 1` (`:679`); while loading, the page shows its own 40vh `Spinner` (`:624-627`) instead of the `Table`'s loader, unlike sibling pages ([DS-11](../shared/states.md)). | Always render the count; let `Table` handle `isLoading`. | From the second audit |
| 10 | Low | **Status/complexity chips: Badge copies on `div`, low-contrast tints** (MGT-INT-TASKS-08). Chips are `div`s with copied Badge classes incl. `focus:ring-2` (`:296-300`, `:311-323`); colours `text-warning`/`text-success`/`text-brand-blue` on 5–10 % tints (`getComplexityColor`, [`intern-helpers.ts:248-261`](../../../src/features/intern/utils/intern-helpers.ts#L248)) ([DS-05](../shared/buttons-and-colour.md)). Category suggestions come only from tasks on the current page (`:188-194`). | `Badge` with `warning`/`success` variants that meet 4.5:1; fetch categories from the API or a distinct list. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 11 | Medium | **Task list API errors render as an empty table** (MGT-INT-TASKS-B1). Only `data`/`isLoading` are read (`admin-tasks-client.tsx:176`); no error boundary, so `Table` shows "No data to display" ([DS-11](../shared/states.md)). | Error state with retry. | Rechecked in today's code: still there |
| 12 | Low | **Assignee picker capped at 1,000 interns and excludes Intern Leads** (MGT-INT-TASKS-B2). Assignees come from `useManageInternsList({ page: 1, perPage: 1000 })` and `!item.is_lead` (`:147-154`), filtered client-side. Interns beyond the first page, and all leads, cannot be selected. Excluding leads may be intentional; the cap is silent either way. | Any assignable intern can be found. | Needs checking |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 7 columns with `min-w-[150px]`/`min-w-[200px]`/`w-28…` widths (`:205-241`) fit. |
| Tablet 768×1024 | Table total min width ≈ 1,000 px → horizontal scroll with hidden scrollbar ([DS-01](../shared/design-direction.md), [DS-14](../shared/tables.md)). Title/assignee truncated at 150/200 px with `title` tooltip only. |
| Mobile 390×844 | Search full width; table scroll only; icon actions `size-8` (32 px, [DS-09](../shared/forms.md)). Dialogs use `max-h-[60vh]` inner scroll — OK. |

Recommended: card layout under `md` (title + status chip; assignee · deadline · complexity) with a ⋯ menu.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Sort header not keyboard-operable | `:646-653` | Medium | See MGT-INT-04 |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Create / assign task | Dialog with complexity questions | Sheet, same fields |
| Review submission | Rating and remarks | Sheet |

**Drawn above:** Assign New Task; Review: Write test plan; Delete task?; Preview: the intern sees this card; Send back to the intern?; Review trail.

## Table, modal, sheet or page?

Paged **table**. Assign and edit are a **sheet**; review opens in a **sheet**; delete uses `ConfirmDialog`.

## Data and images kept

Nothing is removed. Title, category, hashtag, description, done looks like, intern, deadline, complexity with questions and override reason, karma, status, submission, days late and reason, remark, suggested rating, comment for the Appraiser; search, status, team, include former.

## Field check

49 of the 53 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Nothing submitted yet; Task creation progress; Assign To (MUID or Name).

## Components

- **Reuse as they are:** `Table`, `Select`, `Badge`, `Sheet`, `MuidSearchInput`, `CustomDateTimePicker`

[Back to the index](../README.md)
