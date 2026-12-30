# Appraisal

| | |
|---|---|
| **Route** | `/dashboard/management/manage-interns/appraisal` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data |
| **Findings** | 2 medium |

A focused job: decide the karma for verified tasks. Recent changes improved how rows are picked.

**What makes this page its own:** The work, the Lead's opinion and the karma it gives sit together; unflagged tasks can be approved in one go.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Appraisal, laptop](../assets/existing/code_management_interns-appraisal.webp)

**Phone**

![Existing: Appraisal, phone](../assets/existing/code_management_interns-appraisal-phone.webp)

**Tab: appraised**

![Existing: Appraisal, tab: appraised](../assets/existing/code_management_interns-appraisal.tab-appraised.webp)

**Tab: lead report**

![Existing: Appraisal, tab: lead report](../assets/existing/code_management_interns-appraisal.tab-lead-report.webp)

**Dialog: Appraise a task**

![Existing: Appraisal, dialog: appraise a task](../assets/existing/code_management_interns-appraisal.modal-appraise.webp)

**Dialog: View an appraised task**

![Existing: Appraisal, dialog: view an appraised task](../assets/existing/code_management_interns-appraisal.modal-view.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Appraisal](../assets/proposed/management_interns-appraisal.light.webp)

### Dark theme

![Proposed, dark: Appraisal](../assets/proposed/management_interns-appraisal.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| All clear | Nothing to appraise | Tasks appear once a Lead verifies them. | Appraised |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | Flagged tasks can't be ticked, and the greyed box doesn't say why. | [`appraisal-list.tsx:145`](../../../src/app/%28dashboard%29/dashboard/management/manage-interns/appraisal/components/appraisal-list.tsx#L145) | "Review one by one" in place of the box. |
| 2 | Medium | The total being approved is not shown before confirming. | [`appraisal-list.tsx`](../../../src/app/%28dashboard%29/dashboard/management/manage-interns/appraisal/components/appraisal-list.tsx) | "Approve 2 tasks, 170 karma". |

## Modals and sheets

**Drawn above:** Return to the Lead?; Revert this appraisal?; Approve with changes.

## Table, modal, sheet or page?

**ReviewDesk** with bulk approve for tasks without flags; paged **tables** for Appraised and Lead report.

## Data and images kept

Nothing is removed. Pending, Appraised and Lead report tabs; task, intern, team, verified by, submitted, days waiting, overdue, flags (complexity changed by Lead, late, no complexity questions, Lead's rating isn't Good), pending karma, week total, rating, complexity, late reason decision, reason for changes, bulk approve, return to Lead, revert; report: Lead, appraised, changed, complexity raised, complexity lowered; year, month, week, team filters.

## Field check

40 of the 45 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Queue; Year; Month; Any; Why it was changed.

## Components

- **Reuse as they are:** `Table`, `Checkbox`, `Input`, `Badge`, `Sheet`, `ConfirmDialog`
- **New shared component:** `ReviewDesk` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
