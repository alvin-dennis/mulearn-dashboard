# Task types

| | |
|---|---|
| **Route** | `/dashboard/management/tasks/task-type` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 3 medium, 5 low |

A simple list with too many date columns.

**What makes this page its own:** Small list, small page: names lead and history stays quiet.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Task types, laptop](../assets/existing/code_management_tasks-type.webp)

**Phone**

![Existing: Task types, phone](../assets/existing/code_management_tasks-type-phone.webp)

**Dialog: Create Task Type**

![Existing: Task types, dialog: create task type](../assets/existing/code_management_tasks-type.modal-create-task-type.webp)

**Dialog: Delete Task Type**

![Existing: Task types, dialog: delete task type](../assets/existing/code_management_tasks-type.modal-delete.webp)

**Dialog: Edit Task Type**

![Existing: Task types, dialog: edit task type](../assets/existing/code_management_tasks-type.modal-edit.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Task types](../assets/proposed/management_tasks-type.light.webp)

### Dark theme

![Proposed, dark: Task types](../assets/proposed/management_tasks-type.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | No error state. | [`task-type-view.tsx:216`](../../../src/features/tasks/components/task-type/task-type-view.tsx#L216) | `QueryErrorState`. |
| 2 | Low | Four audit columns for a list of names. | [`task-type-view.tsx`](../../../src/features/tasks/components/task-type/task-type-view.tsx) | Stack into Created and Updated. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | High | **Icon-only Edit/Delete without labels; grey icon on red Delete** (MGT-TASKS-TYPE-01). Same pattern as Tasks List: `Pencil`/`Trash2` buttons with no `aria-label`/tooltip; Delete is `variant="destructive"` with a `text-muted-foreground` icon ([`task-type-view.tsx:184-206`](../../../src/features/tasks/components/task-type/task-type-view.tsx#L184); [DS-06](../shared/buttons-and-colour.md)). | `aria-label={\`Edit ${row.title}\`}` / `\`Delete ${row.title}\``; ghost button with `text-destructive` icon. | The cited code is unchanged |
| 4 | Medium | **Validation errors only as toasts** (MGT-TASKS-TYPE-02). Empty title → `toast.error("Title is required")` ([`task-type-view.tsx:93-96,108-111`](../../../src/features/tasks/components/task-type/task-type-view.tsx#L93)); the input has native `required` ([`task-type-dialog.tsx:61-68`](../../../src/features/tasks/components/task-type/task-type-dialog.tsx#L61)) so a whitespace-only title passes the browser check and fails via toast. Server errors (e.g. duplicate) are also toast-only ([`use-task-types.ts:37-42`](../../../src/features/tasks/hooks/use-task-types.ts#L37)). | `react-hook-form` + `FormMessage` under the input (`z.string().trim().min(1, "Enter a type name")`); map server errors to the field. | The cited code is unchanged |
| 5 | Medium | **Plain "No data to display" and no error state** (MGT-TASKS-TYPE-04). The view reads only `{ data, isLoading }` ([`task-type-view.tsx:30-35`](../../../src/features/tasks/components/task-type/task-type-view.tsx#L30)); empty, no-search-results and load-failure all show Table's "No data to display" ([`Table.tsx:305-309`](../../../src/components/dashboard/table/Table.tsx#L305)). | Mirror Tasks List: `StateDisplay variant="no-results"` when searching, an empty state with a "Create task type" CTA otherwise, and `InlineErrorFallback` on `isError`. | The cited code is unchanged |
| 6 | Low | **Inconsistent dialogs and pending labels** (MGT-TASKS-TYPE-03). Custom confirm dialog instead of `ConfirmDialog`; pending labels are built as `` `${actionText}...` `` → "Delete...", "Create...", "Save..." ([`task-type-dialog.tsx:76,91`](../../../src/features/tasks/components/task-type/task-type-dialog.tsx#L76)); Cancel stays enabled during a pending mutation ([`task-type-dialog.tsx:72,82`](../../../src/features/tasks/components/task-type/task-type-dialog.tsx#L72)). | Use `ConfirmDialog` (as [`tasks-view.tsx:357-368`](../../../src/features/tasks/components/tasks-view.tsx#L357)); pending labels "Deleting…", "Creating…", "Saving…". | The cited code is unchanged |
| 7 | Low | **Over-built for one field: audit columns, CSV export, toolbar spacer** (MGT-TASKS-TYPE-05). Four of five columns are audit metadata ([`task-type-view.tsx:63-69`](../../../src/features/tasks/components/task-type/task-type-view.tsx#L63)); a CSV export of up to 1000 types is offered ([`task-type-view.tsx:136-179`](../../../src/features/tasks/components/task-type/task-type-view.tsx#L136)); `searchPosition="right"` renders an empty 240px `aria-hidden` spacer on desktop ([`TableTop.tsx:71-76`](../../../src/components/dashboard/table/TableTop.tsx#L71)). Title/subtitle "Task Type" / "Manage Task Types" say the same thing; metadata promises "types and categories" that don't exist ([`page.tsx:8`](../../../src/app/%28dashboard%29/dashboard/management/tasks/task-type/page.tsx#L8)). | Columns: Title, Tasks using it (if available), Updated (relative + by-tooltip). Drop CSV or move it into a `⋯` menu. Title "Task types", subtitle "Types group tasks in the task form." | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 8 | Low | **CSV export is cut off at the first "#" in any value** (MGT-TASKS-TYPE-B1). The CSV is built as a `data:` URI and passed through `encodeURI` ([`task-type-view.tsx:166-169`](../../../src/features/tasks/components/task-type/task-type-view.tsx#L166)); `encodeURI` does not escape `#`, so the browser treats everything after it as a URL fragment and the file is truncated. (Other characters like `%` sequences can also corrupt it.) Use a `Blob` + `URL.createObjectURL` as the verification table does. | All rows exported. | The cited code is unchanged |
| 9 | Low | **Deleting the last row on the last page leaves an empty page with no pagination** (MGT-TASKS-TYPE-B2). `currentPage` is not adjusted ([`task-type-view.tsx:126-134`](../../../src/features/tasks/components/task-type/task-type-view.tsx#L126)); Table renders "No data to display" and hides pagination when there are no rows ([`Table.tsx:305-311`](../../../src/components/dashboard/table/Table.tsx#L305)), so the user has no control to go back except changing search/rows-per-page. | Move to the previous page. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 7 columns incl. Sl.no and Action; fine. Empty 240px spacer left of search (TYPE-05). |
| Tablet 768×1024 | Fine; may scroll horizontally with long names. |
| Mobile 390×844 | Header button full width (good). Table scrolls horizontally ([DS-14](../shared/tables.md)); Action column off-screen. Dialog `sm:max-w-[425px]` OK. Row buttons 32px ([DS-09](../shared/forms.md)). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| No `h1` | [`task-type-view.tsx:215-217`](../../../src/features/tasks/components/task-type/task-type-view.tsx#L215) | Medium | `PageHeader` |
| Sort buttons unnamed / no `aria-sort` | [`Thead.tsx:43-51`](../../../src/components/dashboard/table/Thead.tsx#L43) | Medium | See MGT-TASKS-LIST-05 |

## Modals and sheets

**Drawn above:** Add task type; Delete Research?.

## Table, modal, sheet or page?

Paged **table**, with a one-field **dialog**.

## Data and images kept

Nothing is removed. Title, Updated On, Updated By, Created On, Created By.

## Field check

4 of the 9 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Updated On; Updated By; Created On; Created By; Manage Task Types.

## Components

- **Reuse as they are:** `Table`, `SearchBar`, `Dialog`, `ConfirmDialog`, `QueryErrorState`

[Back to the index](../README.md)
