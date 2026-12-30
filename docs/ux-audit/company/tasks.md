# Company tasks

| | |
|---|---|
| **Route** | `/dashboard/company/tasks` |
| **Score today** | 6/10 |
| **How it was checked** | browser: company, empty; dialogs from code, then compared with the second audit you supplied |
| **Findings** | 1 high, 4 medium, 2 low |

Good structure. Templates and deletes need care.

**What makes this page its own:** Templates sit beside the list as ready-made cards, so the fifth task takes a minute.

## Existing UI

**Page**

![Existing: Company tasks, page](../assets/existing/company_company_tasks.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Company tasks](../assets/proposed/company_tasks.light.webp)

### Dark theme

![Proposed, dark: Company tasks](../assets/proposed/company_tasks.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No company tasks yet | Create one and an admin will review it. | Create Task |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | Deleting uses the browser's own confirm box. | [`tasks-page.tsx:314`](../../../src/features/company-tasks/components/tasks-page.tsx#L314); [`task-templates-list.tsx:45`](../../../src/features/company-tasks/components/task-templates-list.tsx#L45) | `ConfirmDialog` naming the task. |
| 2 | Medium | "Usage Count" is unexplained. | [`create-task-modal.tsx:296`](../../../src/features/company-tasks/components/create-task-modal.tsx#L296) | "Times one learner can do it". |
| 3 | Low | The hashtag rule appears only as an example. | [`create-task-modal.tsx:234`](../../../src/features/company-tasks/components/create-task-modal.tsx#L234) | "Learners post this in Discord. Letters, numbers and dashes." |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **The error replaces the entire page: no title, no reason, no action** (CO-TASKS-01). `if (error) return <div>Failed to load tasks.</div>` (:106-112). | Always render the header and tabs. Show a locked `StateDisplay` for pending and a retryable error otherwise, inside the content area. | From the second audit |
| 5 | Medium | **The whole page is swapped for a skeleton on every tab or page change** (CO-TASKS-02). The list query key includes `statusFilter` and `page`. On change, `isLoading` is true (no cached data for the new key), and the component returns the full-page skeleton, header and tabs included (:69-104). This is the same family as the DS-NOTES "whole page swapped for spinner on refetch" pattern. | Use `placeholderData: keepPreviousData` and render the skeleton only inside the list area. | From the second audit |
| 6 | Medium | **Destructive styling and no retry** (CO-TASKS-04). Red box, red text, no `refetch` (:107-111). The same as CO-MENT-02/03. | A neutral `StateDisplay` with retry. | From the second audit |
| 7 | Low | **Six requests to draw five tab counts** (CO-TASKS-03). Five `per_page=1` queries exist only to read the pagination totals (:43-66). | Ask the backend for a `counts` block in the list response, or fetch the counts only after the list succeeds. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Only the red box. |
| Tablet 768×1024 | Same. |
| Mobile 390×844 | Same. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| No h1 and no headings in the error state. | Results `h1: 0` | High | Always render the header. |
| The error isn't announced. | :107-111 | Medium | Live region or `StateDisplay`. |
| Focus is lost when the tabs unmount on change (CO-TASKS-02). | :87-104 | Medium | Keep the tabs mounted. |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Create task / template | Two similar dialogs | One sheet with "Save as template" |
| Task details | Dialog | Row opens a sheet |

**Drawn above:** Create Task; Create Template; Build a REST API with Django.

## Table, modal, sheet or page?

Paged **table** for tasks. Create is a **sheet**, with templates offered inside it.

## Data and images kept

Nothing is removed. Five status tabs with counts, task list, templates; create form: title, hashtag, karma, type, usage count, level, skills, description; template form: title, hashtag prefix, karma, default description.

## Field check

23 of the 27 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Open menu; Task Details; Required Skills.

## Components

- **Reuse as they are:** `Tabs`, `Table`, `Sheet`, `Badge`, `ConfirmDialog`, `SkillSearchInput`

[Back to the index](../README.md)
