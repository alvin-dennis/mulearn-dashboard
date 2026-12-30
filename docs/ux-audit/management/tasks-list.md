# Tasks list

| | |
|---|---|
| **Route** | `/dashboard/management/tasks/list` |
| **Score today** | 3/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 critical, 2 high, 7 medium, 1 low |

Seventeen columns, each 5–12% wide. No screen shows them legibly, so admins scroll sideways and lose the title.

**What makes this page its own:** Seventeen columns fold into five, and the sheet still shows every one.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Tasks list, laptop](../assets/existing/code_management_tasks-list.webp)

**Phone**

![Existing: Tasks list, phone](../assets/existing/code_management_tasks-list-phone.webp)

**Dialog: Delete Task**

![Existing: Tasks list, dialog: delete task](../assets/existing/code_management_tasks-list.modal-delete.webp)

**Dialog: Edit Task**

![Existing: Tasks list, dialog: edit task](../assets/existing/code_management_tasks-list.modal-edit.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Tasks list](../assets/proposed/management_tasks-list.light.webp)

### Dark theme

![Proposed, dark: Tasks list](../assets/proposed/management_tasks-list.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No match | No tasks match | Search by title or hashtag. | Clear filters |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Critical | 17 columns at 5–12% width. | [`tasks-view.tsx:63`](../../../src/features/tasks/components/tasks-view.tsx#L63). Also in the second audit (MGT-TASKS-LIST-01) | Same data stacked in six columns; the rest in the row's sheet. |
| 2 | High | Failed loads look like "no tasks". | [`tasks-view.tsx:44`](../../../src/features/tasks/components/tasks-view.tsx#L44) | `QueryErrorState`. |
| 3 | Medium | The title scrolls away with the table. | [`tasks-view.tsx`](../../../src/features/tasks/components/tasks-view.tsx) | Title stays first and nothing scrolls sideways. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **Icon-only Edit/Delete buttons have no label, and Delete's icon is grey on red** (MGT-TASKS-LIST-02). Row actions are `Button`s containing only `Pencil` / `Trash2` with no `aria-label` or tooltip ([`tasks-view.tsx:176-195`](../../../src/features/tasks/components/tasks-view.tsx#L176)). The delete button is `variant="destructive"` (red background) but its icon is forced to `text-muted-foreground` ([`tasks-view.tsx:187,194`](../../../src/features/tasks/components/tasks-view.tsx#L187)) — grey on red, worsened by [DS-06](../shared/buttons-and-colour.md). | `aria-label={\`Edit ${row.title}\`}` / `aria-label={\`Delete ${row.title}\`}`; delete as `variant="ghost"` with `text-destructive` icon (as Task Verification does), or collapse both into a `⋯` menu labelled "Actions for {title}". | The cited code is unchanged |
| 5 | Medium | **A failed load is shown as "No active tasks configured"** (MGT-TASKS-LIST-03). The view reads only `{ data, isLoading }` ([`tasks-view.tsx:51-52`](../../../src/features/tasks/components/tasks-view.tsx#L51)). On error, `rows` is empty, so it renders the "No active tasks configured … Use the 'Create Task' button" empty state ([`tasks-view.tsx:284-307`](../../../src/features/tasks/components/tasks-view.tsx#L284)); the only error signal is a transient toast ([`task-error.ts:7-11`](../../../src/features/tasks/hooks/task-error.ts#L7)). | Read `isError`/`refetch` and render `InlineErrorFallback` (or `StateDisplay variant="error"` with a "Try again" button) instead of the empty state. | File changed since; recheck when you fix it |
| 6 | Medium | **No `h1`, ad-hoc header, no way back** (MGT-TASKS-LIST-04). The title is `CardTitle` ([`tasks-view.tsx:204-206`](../../../src/features/tasks/components/tasks-view.tsx#L204)), which renders a `<div>` ([`card.tsx:31-37`](../../../src/components/ui/card.tsx#L31)), so the page has no heading at all. Title "Tasks" differs from the hub card "Tasks List" and metadata "Tasks List \| Management". No back link (MGT-TASKS-02). | `PageHeader title="Tasks" description="Create, edit and retire tasks." action={…buttons}` preceded by a "← Task Hub" link. | The cited code is unchanged |
| 7 | Medium | **Sort buttons are unlabeled and show no direction** (MGT-TASKS-LIST-05). 16 sortable columns each get an icon-only `ArrowUpDown` `Button` with no `aria-label`, no `aria-sort` on the `<th>`, and the same icon regardless of state ([`Thead.tsx:43-51`](../../../src/components/dashboard/table/Thead.tsx#L43)). Each is a full `h-9` ghost button, widening already cramped headers. | Make the header label itself the button: `<button aria-label="Sort by Karma">Karma <ArrowUp\|ArrowDown\|ArrowUpDown/></button>`, and set `aria-sort="ascending\|descending\|none"` on the `th`. Limit sorting to the 6 visible columns (LIST-01). | The cited code is unchanged |
| 8 | Medium | **Edit form: unlabeled Skills/Description, bonus toggle hides but keeps values, event/hashtag rule is surprising** (MGT-TASKS-LIST-07). In the edit dialog's form, `Skills` and `Description *` labels have no `htmlFor` ([`task-form.tsx:373,460`](../../../src/features/tasks/components/task-form.tsx#L373)); inline errors are plain `<p>`s not tied to inputs via `aria-describedby`/`aria-invalid` ([`task-form.tsx:117-119`](../../../src/features/tasks/components/task-form.tsx#L117) and siblings). Selecting an Event makes the Hashtag field (top of the form) fail with "must start with '#evn'" ([`tasks.schema.ts:80-86`](../../../src/features/tasks/schemas/tasks.schema.ts#L80)) — the error appears far from the control that caused it. The three switches sit inside the 2-column grid as if they were one field ([`task-form.tsx:391-430`](../../../src/features/tasks/components/task-form.tsx#L391)). | Use the project `Form`/`FormField`/`FormMessage` pattern; place Event directly under Hashtag with helper text "Event tasks need a hashtag starting with #evn"; move switches into a full-width "Options" row (`md:col-span-2`). | The cited code is unchanged |
| 9 | Low | **Status shown as coloured text only, and redundant with the tabs** (MGT-TASKS-LIST-06). The Status column renders "Active" in `text-green-600` or "Inactive" in muted text ([`tasks-view.tsx:316-320`](../../../src/features/tasks/components/tasks-view.tsx#L316)), but the Active/Inactive tabs already filter by status, so every row in a tab shows the same value. | Drop the Status column; if kept, use the shared `Badge` with a token colour. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 10 | Medium | **Deleting the last row on the last page strands the user on an empty page** (MGT-TASKS-LIST-B1). `handleDeleteConfirm` only closes the dialog ([`tasks-view.tsx:159-167`](../../../src/features/tasks/components/tasks-view.tsx#L159)); `currentPage` stays past `totalPages`, rows are empty, so the "No active tasks configured" empty state renders with no pagination ([`tasks-view.tsx:284-308`](../../../src/features/tasks/components/tasks-view.tsx#L284)) and the user believes there are no tasks. | Page steps back to the previous page (or the list refetches page `totalPages`). | The cited code is unchanged |
| 11 | Medium | **Turning off "Enable Bonus Karma" does not remove the bonus** (MGT-TASKS-LIST-B2). The switch only toggles visibility (`showBonus`) ([`task-form.tsx:422-456`](../../../src/features/tasks/components/task-form.tsx#L422)); the hidden `bonus_karma`/`bonus_time` values are still submitted ([`task-form-dialog.tsx:67-70`](../../../src/features/tasks/components/task-form-dialog.tsx#L67)). | Bonus karma and expiry are cleared. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 19 columns squeezed (LIST-01); headers wrap; sort buttons widen columns. |
| Tablet 768×1024 | Horizontal scroll of the whole table; Action column off-screen to the right, so Edit/Delete are hidden until scrolled. |
| Mobile 390×844 | Header buttons stack full-width (good, [`tasks-view.tsx:211-230`](../../../src/features/tasks/components/tasks-view.tsx#L211)); table is horizontal-scroll only ([DS-14](../shared/tables.md)); row action buttons 32px ([DS-09](../shared/forms.md)). Edit dialog caps at `max-h-[calc(100vh-3rem)]` with an inner scroll ([`dialog.tsx:63`](../../../src/components/ui/dialog.tsx#L63), [`task-form-dialog.tsx:96`](../../../src/features/tasks/components/task-form-dialog.tsx#L96)) — OK. |

Recommended: card rows under `md` and a 6-column desktop table (LIST-01).

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| "Rows per page" text is not the Select's label | [`TableTop.tsx:110-118`](../../../src/components/dashboard/table/TableTop.tsx#L110) | Low | `aria-label="Rows per page"` on `SelectTrigger` |
| Status by colour (green text) | [`tasks-view.tsx:317`](../../../src/features/tasks/components/tasks-view.tsx#L317) | Low | Text is present; drop colour reliance / use Badge |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Task history | Drawer with good error handling | Keep; open it from the sheet |
| Delete task | Confirm | Name the task and say what happens to earned karma |

**Drawn above:** Game jam entry; Edit task; Delete task?; Description editor.

## Table, modal, sheet or page?

Paged **table** with stacked columns, and a **sheet** that shows all seventeen fields for one task.

## Data and images kept

Nothing is removed. Title, Hashtag, Organization, Status, Karma, Usage Count, Variable Karma, Interest Group, Level, Channel, Event, Bonus time, Bonus karma, Updated By, Updated On, Created By, Created On; active and inactive views; CSV.

## Field check

36 of the 38 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Manage task configuration; Submit.

## Components

- **Reuse as they are:** `Tabs`, `Table`, `SearchBar`, `Badge`, `Sheet`, `ConfirmDialog`, `Pagination`, `QueryErrorState`
- **New shared component:** `RowDetailsSheet` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
