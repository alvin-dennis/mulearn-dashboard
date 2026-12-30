# Task hub

| | |
|---|---|
| **Route** | `/dashboard/management/tasks` |
| **Score today** | 4/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 3 medium, 4 low |

Five cards in front of five tools, including one that also lives under Verification.

**What makes this page its own:** Creating a task is the main road; everything else is a side street.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Task hub, laptop](../assets/existing/code_management_tasks-hub.webp)

**Phone**

![Existing: Task hub, phone](../assets/existing/code_management_tasks-hub-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Task hub](../assets/proposed/management_tasks-hub.light.webp)

### Dark theme

![Proposed, dark: Task hub](../assets/proposed/management_tasks-hub.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | "Verify and create tasks based on interest groups." describes two jobs. | [`management-sections.ts:148`](../../../src/lib/management-sections.ts#L148) | "Add one task." |
| 2 | Low | "Manage Task Types." repeats the title. | [`management-sections.ts:156`](../../../src/lib/management-sections.ts#L156) | "The kinds of task people can pick." |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | Medium | **Hub adds a needless click; a tabbed Task module would be faster** (MGT-TASKS-01). `/dashboard/management/tasks` renders only five link cards ([`page.tsx:41-79`](../../../src/app/%28dashboard%29/dashboard/management/tasks/page.tsx#L41)). Getting to the task list takes Management → Task Hub → Tasks List (3 clicks). Two of the five cards ("Task Create", "Tasks Bulk Import") are already header buttons on the Tasks List page ([`tasks-view.tsx:212-230`](../../../src/features/tasks/components/tasks-view.tsx#L212)). "Task Verification" is also a card in the Verification Portal ([`management-sections.ts:117-124`](../../../src/lib/management-sections.ts#L117)). | Make `/dashboard/management/tasks` render the task list directly with a shared sub-nav of route-backed tabs: `Tasks \| Task types \| Verification`. Keep "Create task" and "Bulk import" as header buttons on the Tasks tab (they already exist). Redirect `/tasks/list` to `/tasks`. See section 7. | File changed since; recheck when you fix it |
| 4 | Medium | **Sub-pages have no way back to the hub** (MGT-TASKS-02). The hub has "Back to Management" ([`page.tsx:22-29`](../../../src/app/%28dashboard%29/dashboard/management/tasks/page.tsx#L22)), but `list`, `task-type` and `task-verification` render no back link or breadcrumb at all ([`tasks-view.tsx:201-232`](../../../src/features/tasks/components/tasks-view.tsx#L201), [`task-type-view.tsx:212-232`](../../../src/features/tasks/components/task-type/task-type-view.tsx#L212), [`task-verification-view.tsx:22-53`](../../../src/features/tasks/components/task-verification/task-verification-view.tsx#L22)). `create` has only a form-footer "Cancel", and `bulk-import` a footer "Back to Tasks" button, both going to the hub, not the list. The hub is not in the sidebar, so the only routes back are the browser back button or Management → Task Hub again. | If the hub stays, add the same `ChevronLeft` "Back to Task Hub" link (or a `Management / Task Hub / <page>` breadcrumb) above every sub-page `h1`. If MGT-TASKS-01 is done, the shared tab bar replaces it. | File changed since; recheck when you fix it |
| 5 | Low | **Card and header copy is wrong or tautological** (MGT-TASKS-03). "Task Create — Verify and create tasks based on interest groups" (nothing is verified there) ([`management-sections.ts:137-139`](../../../src/lib/management-sections.ts#L137)); "Task Type — Manage Task Types." ([`management-sections.ts:145-146`](../../../src/lib/management-sections.ts#L145)); "Tasks Bulk Import — Bulk-import tasks via CSV" but the page only accepts `.xlsx` ([`task-bulk-import-view.tsx:57,79`](../../../src/features/tasks/components/task-bulk-import-view.tsx#L57)); the subtitle promises "templates" and "csv uploads" ([`page.tsx:32`](../../../src/app/%28dashboard%29/dashboard/management/tasks/page.tsx#L32)). Card titles ("Tasks List", "Task Create") don't match the page titles ("Tasks", "Create Task"). | Titles = page titles ("Tasks", "Create task", "Task types", "Bulk import", "Task verification"); descriptions: "Create a task for an interest group", "Rename and add task types", "Import many tasks from an Excel (.xlsx) template". Subtitle: "Create, import, type and verify tasks." | File changed since; recheck when you fix it |
| 6 | Low | **Cards carry no status information** (MGT-TASKS-04). Cards are static icon + text ([`page.tsx:47-75`](../../../src/app/%28dashboard%29/dashboard/management/tasks/page.tsx#L47)); the one card that needs attention (Task Verification, with pending items) looks the same as "Task Type". | If the hub is kept, show a count badge (e.g. "12 pending") on Task Verification using the existing `usePendingTasks({ approval_status: "pending", perPage: 1 })` total. | The cited code is unchanged |
| 7 | Low | **Ad-hoc header and hover motion** (MGT-TASKS-05). `h1` is `text-3xl font-bold tracking-tight` ([`page.tsx:30`](../../../src/app/%28dashboard%29/dashboard/management/tasks/page.tsx#L30)) instead of `PageHeader`, larger than every sub-page title ([DS-03](../shared/design-direction.md)). Cards lift and scale on hover (`hover:-translate-y-0.5`, icon `group-hover:scale-105`, arrow `translate-x`) with no reduced-motion guard ([`page.tsx:44,50,69`](../../../src/app/%28dashboard%29/dashboard/management/tasks/page.tsx#L44); [DS-02](../shared/design-direction.md)). | Use `PageHeader title="Task Hub" description=…`; add `motion-safe:` to the hover transforms. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 3-column grid; 5 cards leave a 2-card last row. Fine. |
| Tablet 768×1024 | 2 columns (`sm:grid-cols-2`); fine. |
| Mobile 390×844 | 1 column; five tall cards push "Task Verification" below the fold. Back link is a 20px-tall text link ([DS-09](../shared/forms.md)). |

Recommended: replace the grid with the tabbed module (MGT-TASKS-01), which removes the problem.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Card titles are `<p>` inside links, so the five destinations are not reachable by heading navigation | [`page.tsx:57`](../../../src/app/%28dashboard%29/dashboard/management/tasks/page.tsx#L57) | Low | Use `<h2 className="text-sm font-semibold">` |
| Back link touch target ~20px tall | [`page.tsx:22-29`](../../../src/app/%28dashboard%29/dashboard/management/tasks/page.tsx#L22), [DS-09](../shared/forms.md) | Low | `py-2` / `min-h-11` on mobile |

## Table, modal, sheet or page?

**List** of links. No dialog.

## Data and images kept

Nothing is removed. Tasks List, Task Create, Task Type, Tasks Bulk Import, Task Verification.

## Field check

1 of the 1 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `PageHeader`, `Card`, `Button`

[Back to the index](../README.md)
