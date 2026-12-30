# Interest group tasks

| | |
|---|---|
| **Route** | `/dashboard/ig-tasks` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data |
| **Findings** | 3 medium |

A clear table for leads, with some admin wording left in.

**What makes this page its own:** Tasks carry their group's icon, so a lead of three groups never edits the wrong one.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Interest group tasks, laptop](../assets/existing/code_regions_ig-tasks.webp)

**Phone**

![Existing: Interest group tasks, phone](../assets/existing/code_regions_ig-tasks-phone.webp)

**Dialog: Create IG Task**

![Existing: Interest group tasks, dialog: create ig task](../assets/existing/code_regions_ig-tasks.modal-create-task.webp)

**Dialog: Delete this task?**

![Existing: Interest group tasks, dialog: delete this task?](../assets/existing/code_regions_ig-tasks.modal-delete-task.webp)

**Dialog: Edit & Resubmit Task**

![Existing: Interest group tasks, dialog: edit & resubmit task](../assets/existing/code_regions_ig-tasks.modal-edit-and-resubmit-task.webp)

**Dialog: Task Audit History**

![Existing: Interest group tasks, dialog: task audit history](../assets/existing/code_regions_ig-tasks.modal-view-audit-history.webp)

**Dialog: Task Details**

![Existing: Interest group tasks, dialog: task details](../assets/existing/code_regions_ig-tasks.modal-view-task-details.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Interest group tasks](../assets/proposed/regions_ig-tasks.light.webp)

### Dark theme

![Proposed, dark: Interest group tasks](../assets/proposed/regions_ig-tasks.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No tasks | No tasks for this group yet | Learners need tasks to earn karma. | New Task |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | Delete says the task will be "soft-deleted". | [`ig-tasks-view.tsx:411`](../../../src/features/tasks/components/ig-tasks/ig-tasks-view.tsx#L411) | "It disappears for learners. Karma already earned stays." |
| 2 | Medium | A lead without a group sees a gate, but the menu item still shows. | [`ig-tasks-view.tsx:137`](../../../src/features/tasks/components/ig-tasks/ig-tasks-view.tsx#L137) | Say how to be assigned to a group. |
| 3 | Medium | Create and edit are 627 lines in a dialog. | [`ig-task-form-dialog.tsx`](../../../src/features/tasks/components/ig-tasks/ig-task-form-dialog.tsx) | Same form in a sheet. |

## Modals and sheets

**Drawn above:** Edit task; Delete "Build a landing page"?; Edit and resubmit task; Audit history: Map a user flow; Description editor.

## Table, modal, sheet or page?

Paged **table**. Create and edit use a **sheet** (long form); delete uses `ConfirmDialog`.

## Data and images kept

Nothing is removed. Title, Hashtag, Interest Group, Type, Karma, Status, Updated; create, edit, delete.

## Field check

33 of the 41 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** View task details; View audit history; All My IGs; None; Deleted; All Actions; Task Details; Requested At.

## Components

- **Reuse as they are:** `Table`, `SearchBar`, `Select`, `Badge`, `Sheet`, `ConfirmDialog`, `StateDisplay`

[Back to the index](../README.md)
