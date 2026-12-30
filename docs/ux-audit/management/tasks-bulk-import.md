# Bulk import tasks

| | |
|---|---|
| **Route** | `/dashboard/management/tasks/bulk-import` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 4 medium, 3 low |

A working import that reports problems only after upload.

**What makes this page its own:** The file is checked before anything is saved, and each problem names its row and its fix.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Bulk import tasks, laptop](../assets/existing/code_management_tasks-bulk-import.webp)

**Phone**

![Existing: Bulk import tasks, phone](../assets/existing/code_management_tasks-bulk-import-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Bulk import tasks](../assets/proposed/management_tasks-bulk-import.light.webp)

### Dark theme

![Proposed, dark: Bulk import tasks](../assets/proposed/management_tasks-bulk-import.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Wrong file | We can't read this file | Use the template and keep its column names. | Download template |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Rows are not checked before importing. | [`task-bulk-import-view.tsx:54`](../../../src/features/tasks/components/task-bulk-import-view.tsx#L54) | Show the problem rows before the final button, if the server can check without saving. |
| 2 | Medium | Failed rows show raw JSON as the "Data Snippet". | [`task-bulk-import-view.tsx:148`](../../../src/features/tasks/components/task-bulk-import-view.tsx#L148) | Show the task's title beside its row number and error. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | Medium | **File format contradicts itself (CSV vs.xlsx)** (MGT-TASKS-BULK-01). Page copy, `accept` and the template say `.xlsx` ([`task-bulk-import-view.tsx:57,79`](../../../src/features/tasks/components/task-bulk-import-view.tsx#L57), [`use-tasks.ts:186-187`](../../../src/features/tasks/hooks/use-tasks.ts#L186)), but the hub card, page metadata and hub subtitle say "via CSV" / "csv uploads" ([`management-sections.ts:155`](../../../src/lib/management-sections.ts#L155), [`page.tsx:8`](../../../src/app/%28dashboard%29/dashboard/management/tasks/bulk-import/page.tsx#L8), [`page.tsx:32`](../../../src/app/%28dashboard%29/dashboard/management/tasks/page.tsx#L32)). Tasks List's export is CSV, which an admin may try to re-import. | Say "Excel (.xlsx)" everywhere; title "Import tasks from Excel". | File changed since; recheck when you fix it |
| 4 | Medium | **No instructions on template columns or reference values** (MGT-TASKS-BULK-02). The only guidance is "Upload an Excel (.xlsx) file to create multiple tasks in bulk" ([`task-bulk-import-view.tsx:56-58`](../../../src/features/tasks/components/task-bulk-import-view.tsx#L56)); nothing says which columns are required, the `#evn` hashtag rule for event tasks ([`tasks.schema.ts:80-86`](../../../src/features/tasks/schemas/tasks.schema.ts#L80)), karma minimum 10, or how IG/level/type are referenced (name vs ID). | Numbered steps: "1. Download template · 2. Fill one task per row · 3. Upload". Under step 2, a collapsible list of required columns and rules (hashtag, title, karma ≥ 10, usage count ≥ 1, type, description; `#evn…` for event tasks). | The cited code is unchanged |
| 5 | Medium | **Failure table truncates the data that would explain the error** (MGT-TASKS-BULK-03). "Data Snippet" shows `JSON.stringify(failure.data)` in a `max-w-xs truncate` mono cell ([`task-bulk-import-view.tsx:168-170`](../../../src/features/tasks/components/task-bulk-import-view.tsx#L168)); there is no tooltip, expand, or download of failed rows. The table has no horizontal scroll wrapper — only `overflow-hidden` + `overflow-y-auto` ([`task-bulk-import-view.tsx:137`](../../../src/features/tasks/components/task-bulk-import-view.tsx#L137)). | Replace the JSON column with the row's Hashtag + Title; add "Download failed rows (.xlsx/.csv)" so admins fix and re-upload only those; wrap the table in `overflow-x-auto`. | The cited code is unchanged |
| 6 | Low | **Results have no next step** (MGT-TASKS-BULK-04). After success, the card says "N tasks were imported successfully" ([`task-bulk-import-view.tsx:110-121`](../../../src/features/tasks/components/task-bulk-import-view.tsx#L110)) with no link to see them; the toast always says "Bulk import process completed" even if every row failed ([`task-bulk-import-view.tsx:40`](../../../src/features/tasks/components/task-bulk-import-view.tsx#L40)). | Toast "Imported 12 of 15 tasks" (warning variant if any failed); add a "View tasks" button linking to `/tasks/list` and "Import another file". | The cited code is unchanged |
| 7 | Low | **No `h1`, skipped heading levels, footer-only way back** (MGT-TASKS-BULK-05). Page title is a `CardTitle` `<div>` ([`task-bulk-import-view.tsx:53-55`](../../../src/features/tasks/components/task-bulk-import-view.tsx#L53)); results use `h4` ([`task-bulk-import-view.tsx:114,129`](../../../src/features/tasks/components/task-bulk-import-view.tsx#L114)) with no `h1`–`h3` above. Way back is only the footer button to the hub (MGT-TASKS-02). | `PageHeader` with `h1`; results as `h2` "Import results" and `h3`s; "← Tasks" link at the top. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 8 | Low | **Empty results card when the response has no Success and no Failed rows** (MGT-TASKS-BULK-B1). `importResult` is set, so the "Import Results" card renders, but both inner blocks are conditional on non-empty arrays ([`task-bulk-import-view.tsx:103,110,124`](../../../src/features/tasks/components/task-bulk-import-view.tsx#L103)) — an empty card titled "Import Results". | A message such as "No rows found in the file". | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Narrow `max-w-4xl` column; fine. |
| Tablet 768×1024 | Fine. |
| Mobile 390×844 | Header button goes full width (good). Footer buttons stay side by side and are not full width ([`task-bulk-import-view.tsx:84`](../../../src/features/tasks/components/task-bulk-import-view.tsx#L84)), unlike the Create page. Failures table (3 columns) can overflow with long error strings; no `overflow-x-auto` (BULK-03). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| FileUpload "remove file" button is icon-only with no `aria-label` | [`file-upload.tsx:69-76`](../../../src/components/ui/file-upload.tsx#L69) | Medium | `aria-label={\`Remove ${value.name}\`}` (shared component) |
| Drop zone has no associated visible label; hidden `<input type=file>` has no label | [`file-upload.tsx:49-57`](../../../src/components/ui/file-upload.tsx#L49), [`task-bulk-import-view.tsx:72-81`](../../../src/features/tasks/components/task-bulk-import-view.tsx#L72) | Low | Add `<Label>Task file (.xlsx)</Label>` and `aria-label` on the input |
| Results appear below the fold with no live-region announcement | [`task-bulk-import-view.tsx:103`](../../../src/features/tasks/components/task-bulk-import-view.tsx#L103) | Low | `role="status"` on the summary, or scroll/focus to it |

## Table, modal, sheet or page?

Page with three steps; results are a paged **table**.

## Data and images kept

Nothing is removed. Template download, file upload, result summary with errors.

## Field check

7 of the 8 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Error Details.

## Components

- **Reuse as they are:** `StepperHeader`, `FileUpload`, `Table`, `Alert`, `Button`

[Back to the index](../README.md)
