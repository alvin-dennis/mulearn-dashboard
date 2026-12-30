# Manage one problem statement

| | |
|---|---|
| **Route** | `/dashboard/manage-problem-statements/[id]` |
| **Score today** | 7/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 3 medium, 4 low |

Confirm messages here are the best in the app: each says what happens to participants.

**Keep:** "It will be hidden from learners. Existing participants and submissions are kept."

**What makes this page its own:** Four numbers, then the people. A solution link is one click from every row.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Manage one problem statement, laptop](../assets/existing/code_community_manage-problem-statement-detail.webp)

**Phone**

![Existing: Manage one problem statement, phone](../assets/existing/code_community_manage-problem-statement-detail-phone.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Manage one problem statement](../assets/proposed/community_manage-problem-statement-detail.light.webp)

### Dark theme

![Proposed, dark: Manage one problem statement](../assets/proposed/community_manage-problem-statement-detail.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No one has started yet | Share the public page with campuses. | View Public Page |
| Missing | We can't find this problem statement | It may have been deleted. | Problem Statements |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | The solutions are below the description, although they are why the owner returns. | [`manage-problem-statement-detail-view.tsx:444`](../../../src/features/problem-statements/components/manage-problem-statement-detail-view.tsx#L444) | Put participants first, description in a second tab. |
| 2 | Low | Delete sits beside everyday actions. | [`manage-problem-statement-detail-view.tsx:379`](../../../src/features/problem-statements/components/manage-problem-statement-detail-view.tsx#L379) | Move it into a menu. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | Medium | **Any failure is shown as "Problem statement not found"** (MPS-D-01). `if (isError \|\| !statement)` renders the 404 illustration with "Problem statement not found. It may have been deleted, or you don't have access to manage it." ([`manage-problem-statement-detail-view.tsx:277-286`](../../../src/features/problem-statements/components/manage-problem-statement-detail-view.tsx#L277)). A 500 or a network error gets the same message, with no Retry. A co-admin (see MPS-05) or a mentor never reaches it anyway, because they are redirected first. | Branch on status: 404 → current copy; 403 → permission or verification copy (same as MPS-02); other errors → `QueryErrorState` with Retry. | The cited code is unchanged |
| 4 | Medium | **Participants roster table has no small-screen layout** (MPS-D-02). Four or five columns (Learner, Status, Solution, Date, [Remove]) in a shadcn `Table`. The Date cell is `whitespace-nowrap` ("Submitted 12 Jan 2027") and the Solution cell is `max-w-64` ([`manage-problem-statement-detail-view.tsx:504-585`](../../../src/features/problem-statements/components/manage-problem-statement-detail-view.tsx#L504)). On phones this means horizontal scrolling with a hidden scrollbar ([DS-14](../shared/tables.md), [DS-01](../shared/design-direction.md)). | Below `md`, render one card per participant (name + muID, status badge, solution link, date). | The cited code is unchanged |
| 5 | Low | **Section headings aren't headings** (MPS-D-03). "Participants" is a `CardTitle` div (`:442`). Check the About section title too. The stat cards' titles are not headings either. | Render the section titles as `h2` (`CardTitle asChild` or an explicit `<h2>`). | From the second audit |
| 6 | Low | **Decorative accent colours on stat cards** (MPS-D-04). Trying, Submitted, Deadline and Published each use a different chart accent (`chart-2`, `chart-3`, `chart-4`, `chart-1`, [`manage-problem-statement-detail-view.tsx:385-430`](../../../src/features/problem-statements/components/manage-problem-statement-detail-view.tsx#L385)) with tinted icon tiles. The colours carry no meaning ([DS-13](../shared/design-direction.md)). | Use one neutral accent, and use colour only for state (e.g. a warning tone when the deadline is under 3 days or has passed). | The cited code is unchanged |
| 7 | Low | **New-tab links without warning; repeated "Remove participant" labels** (MPS-D-05). "View Public Page" (`:363-370`) and each solution link (`:546-561`) use `target="_blank"` with no visible or SR cue beyond a small ExternalLink icon. The admin-only `RowActionButton label="Remove participant"` is identical on every row (`:573-582`). | Add `sr-only` "(opens in new tab)" and use `label={\`Remove ${full_name}\`}`. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Source: header and actions side by side at `lg`; 4 stat cards in a row. |
| Tablet 768×1024 | Source: actions wrap under the title; stat cards 2×2 (`sm:grid-cols-2`); with the 240px sidebar ([DS-16](../shared/app-shell.md)) the roster toolbar (tabs + 256px search) switches to a row at `sm` and may be tight. Needs further verification. |
| Mobile 390×844 | Source: stat cards stack (four ~112px cards before any content); roster table scrolls horizontally (MPS-D-02). |

Recommended: on mobile, collapse the stats into a 2×2 compact grid and move the roster above About (the roster is what companies come back for).

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Roster search placeholder-only (shared SearchBar, [DS-21](../shared/tables.md)) | :466-474 | Medium | Label |
| "More actions" icon button is named (good) | :355 | — | — |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Publish, Unpublish, Delete, Remove participant | Clear effects stated | Keep; add the title to each question |

**Drawn above:** Unpublish this problem statement?; Edit Problem Statement.

## Table, modal, sheet or page?

Page with a paged **table** of participants. Edit opens a **sheet**; publish, unpublish and delete use `ConfirmDialog`.

## Data and images kept

Nothing is removed. Trying, Submitted, Deadline and Published cards; description; participants table with solution links; publish, unpublish, delete.

## Field check

29 of the 36 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Manage Problem Statement; Problem statement not found; More actions; Delete this problem statement?; Delete; Remove mentioned user.

## Components

- **Reuse as they are:** `StatCard`, `Table`, `SearchBar`, `ConfirmDialog`, `Dialog`, `Badge`

[Back to the index](../README.md)
