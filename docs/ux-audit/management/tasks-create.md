# Create task

| | |
|---|---|
| **Route** | `/dashboard/management/tasks/create` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 8 medium, 2 low |

Seventeen fields in one block. Only seven are required, but they are mixed with the rest.

**What makes this page its own:** Four short groups and a live karma card, instead of seventeen fields in a row.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Create task, laptop](../assets/existing/code_management_tasks-create.webp)

**Phone**

![Existing: Create task, phone](../assets/existing/code_management_tasks-create-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Create task](../assets/proposed/management_tasks-create.light.webp)

### Dark theme

![Proposed, dark: Create task](../assets/proposed/management_tasks-create.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Required and optional fields are mixed. | [`task-form.tsx:116`](../../../src/features/tasks/components/task-form.tsx#L116) | "The task", "Who and where", "Extras"; required ones first. |
| 2 | Medium | "Usage Count" and "Variable Karma" are unexplained. | [`task-form.tsx`](../../../src/features/tasks/components/task-form.tsx) | One line of help under each. |
| 3 | Medium | "Hashtag is required" shows in red as soon as the page opens, before anyone types. Seen when today's code was run. | [`task-form.tsx:89`](../../../src/features/tasks/components/task-form.tsx#L89) | Check the hashtag only after the field has been used, or when the form is sent. |
| 4 | Low | Bonus expiry uses the browser's own date box, unlike other pages. | [`task-form.tsx:451`](../../../src/features/tasks/components/task-form.tsx#L451) | `CustomDateTimePicker`. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | Medium | **Flat 15-field grid with no grouping; required fields scattered** (MGT-TASKS-NEW-01). All fields share one `md:grid-cols-2` grid ([`task-form.tsx:112`](../../../src/features/tasks/components/task-form.tsx#L112)); required fields are Hashtag, Title, Karma, Usage Count, Type and Description ([`tasks.schema.ts:40-65`](../../../src/features/tasks/schemas/tasks.schema.ts#L40)), but Type is the 6th field and Description is last after the bonus panel ([`task-form.tsx:202,459`](../../../src/features/tasks/components/task-form.tsx#L202)). The three switches are a grid cell that visually pairs with "Skills" ([`task-form.tsx:391-430`](../../../src/features/tasks/components/task-form.tsx#L391)). | Three titled sections: **Basics** (Hashtag, Title, Type, Description), **Rewards** (Karma, Usage count, Variable karma, Bonus), **Targeting** (Interest group, Level, Organization, Channel, Event, Skills, Discord link), plus **Status** (Active) next to the submit button. Mark optional fields "(optional)" instead of starring required ones. | The cited code is unchanged |
| 6 | Medium | **Event/hashtag coupling error appears on the wrong field** (MGT-TASKS-NEW-02). Selecting an Event forces the Hashtag to start with `#evn`; the error is attached to Hashtag ([`tasks.schema.ts:80-86`](../../../src/features/tasks/schemas/tasks.schema.ts#L80)) and re-triggered when Event changes ([`task-form.tsx:87-90`](../../../src/features/tasks/components/task-form.tsx#L87)). Hashtag is the first field; Event is the 10th. No helper text explains the rule beforehand. | Put Event directly under Hashtag; add helper text under Hashtag: "Event tasks must start with #evn". Optionally auto-prefix when an event is picked. | The cited code is unchanged |
| 7 | Medium | **Skills and Description labels are not associated; errors not linked** (MGT-TASKS-NEW-03). `<Label>Skills</Label>` and `<Label>Description *</Label>` have no `htmlFor`, and `MultiSelect`/`MarkdownEditor` get no `id`/`aria-labelledby` ([`task-form.tsx:373-387,460-471`](../../../src/features/tasks/components/task-form.tsx#L373)). All error `<p>`s lack `id` + `aria-describedby`, and inputs lack `aria-invalid` ([`task-form.tsx:117-119`](../../../src/features/tasks/components/task-form.tsx#L117) etc.). | Migrate to `Form`/`FormField`/`FormLabel`/`FormControl`/`FormMessage`, which wires `id`, `aria-describedby` and `aria-invalid`; pass `aria-labelledby` into `MultiSelect` and `MarkdownEditor`. | The cited code is unchanged |
| 8 | Medium | **No `h1`, no back link** (MGT-TASKS-NEW-05). Title rendered as `CardTitle` (`<div>`) ([`task-create-view.tsx:49-51`](../../../src/features/tasks/components/task-create-view.tsx#L49), [`card.tsx:31-37`](../../../src/components/ui/card.tsx#L31)); no breadcrumb/back link — only Cancel at the very bottom of a long form. | "← Tasks" link (to `/tasks/list`) above a `PageHeader title="Create task"`. | The cited code is unchanged |
| 9 | Low | **Defaults and placeholders contradict validation** (MGT-TASKS-NEW-04). Karma placeholder is "100" while the default value is 10 and minimum is 10 ([`task-form.tsx:57,141`](../../../src/features/tasks/components/task-form.tsx#L57), [`tasks.schema.ts:55`](../../../src/features/tasks/schemas/tasks.schema.ts#L55)); Hashtag defaults to a lone "#" which fails "Hashtag is required" ([`task-form.tsx:55`](../../../src/features/tasks/components/task-form.tsx#L55)). Usage count error copy "Mention the number of uses" ([`tasks.schema.ts:60`](../../../src/features/tasks/schemas/tasks.schema.ts#L60)) is unclear. | Helper texts: "Minimum 10", "How many times one learner can complete this task"; error "Enter at least 1". | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 10 | Medium | **After creating (or cancelling), the user lands on the hub, not the task list** (MGT-TASKS-NEW-B1). `router.push("/dashboard/management/tasks")` on success and on cancel ([`task-create-view.tsx:41,61`](../../../src/features/tasks/components/task-create-view.tsx#L41)) goes to the card hub; the user must click "Tasks List" again to see the result. | Return to `/dashboard/management/tasks/list`, where the new task is visible. | The cited code is unchanged |
| 11 | Medium | **Disabling "Enable Bonus Karma" still submits the bonus** (MGT-TASKS-NEW-B2). The switch only hides the fields ([`task-form.tsx:422-456`](../../../src/features/tasks/components/task-form.tsx#L422)); `bonus_karma`/`bonus_time` are still sent ([`task-create-view.tsx:31-34`](../../../src/features/tasks/components/task-create-view.tsx#L31)). | Task has no bonus. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | `max-w-4xl` centred; 2-column grid; fine apart from grouping. |
| Tablet 768×1024 | 2 columns from `md`; fine. |
| Mobile 390×844 | Single column; actions stack (`flex-col-reverse`, full width) ([`task-form.tsx:480`](../../../src/features/tasks/components/task-form.tsx#L480)) — good. Very long scroll with no section headings; `datetime-local` bonus input behaviour varies by browser (Needs further verification). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Required marked only by a visual `*` in label text | [`task-form.tsx:115`](../../../src/features/tasks/components/task-form.tsx#L115) | Low | `aria-required` on inputs, or "(optional)" convention |
| Switch touch targets small ([DS-09](../shared/forms.md)) | [`task-form.tsx:397`](../../../src/features/tasks/components/task-form.tsx#L397) | Low | Make the whole row the label |

## Table, modal, sheet or page?

Full **page** form in groups with a preview: seventeen fields are too many for a dialog.

## Data and images kept

Nothing is removed. Hashtag, Title, Karma, Usage Count, Channel, Type, Level, Interest Group, Organization, Discord Link, Event, Skills, Active, Variable Karma, Bonus Karma, Bonus Expiry, Description.

## Field check

18 of the 22 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** None; Interest Group (IG); Enable Bonus Karma; Bonus Expiry Date & Time.

## Components

- **Reuse as they are:** `Form`, `Card`, `Combobox`, `SkillSearchInput`, `Switch`, `CustomDateTimePicker`, `MarkdownEditor`

[Back to the index](../README.md)
