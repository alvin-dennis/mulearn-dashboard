# Issue or revoke

| | |
|---|---|
| **Route** | `/dashboard/management/manage-achievements/issue` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 2 high, 5 medium, 3 low |

Pick a person, then issue or revoke from one long list of every achievement.

**What makes this page its own:** The person's whole medal shelf is on screen, so you never issue what they already have.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Issue or revoke, laptop](../assets/existing/code_management_achievements-issue.webp)

**Phone**

![Existing: Issue or revoke, phone](../assets/existing/code_management_achievements-issue-phone.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Issue or revoke](../assets/proposed/management_achievements-issue.light.webp)

### Dark theme

![Proposed, dark: Issue or revoke](../assets/proposed/management_achievements-issue.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Start | Choose a person first | Then issue or revoke any achievement. | Search |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Issue and Revoke take the same place on each card and differ only by outline colour. | [`issue-revoke-panel.tsx:250`](../../../src/features/achievements/components/issue-revoke-panel.tsx#L250) | Issue is the form; Revoke is a row action on what the person already has. |
| 2 | Medium | Revoking needs the consequence spelled out. | [`issue-revoke-panel.tsx:372`](../../../src/features/achievements/components/issue-revoke-panel.tsx#L372) | "Demo One loses the badge and its credential." |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | High | **"Select User" picker is not keyboard/screen-reader operable** (MGT-ACH-ISSUE-02). `<Label>Select User</Label>` has no `htmlFor` and the `Input` no `id` ([`issue-revoke-panel.tsx:381-398`](../../../src/features/achievements/components/issue-revoke-panel.tsx#L381)), so the field is unnamed. Results are plain `button`s in a `div` (399-447) with no combobox/listbox roles, no `aria-expanded`, no arrow keys; a 150ms `onBlur` timer (395) closes the list when the user tabs toward it. | Shared `UserSearchCombobox` (shadcn `Command` + `Popover`) with `<Label htmlFor="issue-user">User</Label>`; same component on Simulate and Logs. | The cited code is unchanged |
| 4 | Medium | **No page `h1`, no way back** (MGT-ACH-ISSUE-01). Title is `<h2>` ([`issue-revoke-panel.tsx:372`](../../../src/features/achievements/components/issue-revoke-panel.tsx#L372)); no back link ([`page.tsx:13-17`](../../../src/app/%28dashboard%29/dashboard/management/manage-achievements/issue/page.tsx#L13)). | Module tab shell (MGT-ACH-01). | The cited code is unchanged |
| 5 | Medium | **Held/not-held status is shown only by which button appears** (MGT-ACH-ISSUE-03). A row shows "Issue" (green outline) if the user lacks the achievement and "Revoke" (red outline) if they hold it ([`issue-revoke-panel.tsx:247-267`](../../../src/features/achievements/components/issue-revoke-panel.tsx#L247)). There is no "Held"/"Not held" label or issued date, so status must be inferred from a verb and its colour. | Add a status chip before the action: `✓ Held · 12 Mar 2026` (neutral text + icon) or `Not held`. Optionally sort Held first, matching the "Already issued" filter. | The cited code is unchanged |
| 6 | Medium | **Nested 60vh scroll box inside the page** (MGT-ACH-ISSUE-04). The list is `max-h-[60vh] overflow-y-auto` ([`issue-revoke-panel.tsx:551`](../../../src/features/achievements/components/issue-revoke-panel.tsx#L551)) inside an already scrolling page, with scrollbars hidden app-wide ([DS-01](../shared/design-direction.md)). | Remove `max-h-[60vh] overflow-y-auto`; let the page scroll and make the filter row `sticky top-0 bg-background z-10`. | The cited code is unchanged |
| 7 | Medium | **Failed load shows "No achievements found."** (MGT-ACH-ISSUE-06). Only `data`/`isLoading` read from `useAllAchievementsForUser` ([`issue-revoke-panel.tsx:295-296`](../../../src/features/achievements/components/issue-revoke-panel.tsx#L295)); errors render "No achievements found." (559-564) ([DS-11](../shared/states.md)). | `InlineErrorFallback` with Retry. | The cited code is unchanged |
| 8 | Low | **Filter controls unlabelled; misleading empty message** (MGT-ACH-ISSUE-05). Text filter, Type and Status selects have no labels/`aria-label` ([`issue-revoke-panel.tsx:514-547`](../../../src/features/achievements/components/issue-revoke-panel.tsx#L514)); placeholder "Filter achievements by name..." while it also matches description and type (341-344). | `aria-label="Filter achievements"`, `aria-label="Type"`, `aria-label="Status"`; placeholder "Filter by name, type or description". | The cited code is unchanged |
| 9 | Low | **Raw emerald colours break the token system and dark mode** (MGT-ACH-ISSUE-07). `text-emerald-600 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700` on the Issue button ([`issue-revoke-panel.tsx:251`](../../../src/features/achievements/components/issue-revoke-panel.tsx#L251)) and `text-emerald-500` on the dialog icon (130). No `dark:` variants, so hover becomes a near-white flash in dark mode ([DS-08](../shared/design-direction.md)). | Use `Button variant="outline"` with `text-success border-success/30 hover:bg-success/10`, or simply `variant="default" size="sm"` for Issue. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 10 | Low | **Empty-list message ignores the Type/Status filters** (MGT-ACH-ISSUE-B1). "No achievements found." — the condition checks only `search` ([`issue-revoke-panel.tsx:561-563`](../../../src/features/achievements/components/issue-revoke-panel.tsx#L561)), so the admin may think the catalogue is empty. | "No achievements match your filter." | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Picker limited to `max-w-md`, filters `max-w-2xl`, rows full width; fine. |
| Tablet 768×1024 | Fine. |
| Mobile 390×844 | Rows stack: info then a top-bordered full-width action button (good, [`issue-revoke-panel.tsx`](../../../src/features/achievements/components/issue-revoke-panel.tsx)). Filters stack to full width (good). Nested 60vh scroll (ISSUE-04). Clear-selection button is `size-8` (32px, [DS-09](../shared/forms.md)). Dialog `sm:max-w-md` fits. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Unnamed search input; dropdown lacks combobox semantics/keyboard | [`issue-revoke-panel.tsx:381-447`](../../../src/features/achievements/components/issue-revoke-panel.tsx#L381) | High | `Command` combobox + `Label htmlFor` |
| Status conveyed by button verb/colour only | [`issue-revoke-panel.tsx:247-267`](../../../src/features/achievements/components/issue-revoke-panel.tsx#L247) | Medium | Status chip with text |
| Filters unlabelled | [`issue-revoke-panel.tsx:514-547`](../../../src/features/achievements/components/issue-revoke-panel.tsx#L514) | Low | `aria-label`s |
| Issue/Revoke buttons don't name the achievement | [`issue-revoke-panel.tsx:255,`](../../../src/features/achievements/components/issue-revoke-panel.tsx#L255) | Low | `aria-label="Issue {name}"` / `"Revoke {name}"` |
| Revoke reason textarea correctly labelled | [`issue-revoke-panel.tsx:153-163`](../../../src/features/achievements/components/issue-revoke-panel.tsx#L153) | — | Good |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Issue credential | Small dialog | Keep |
| Revoke | Reason | Name the person and achievement |

**Drawn above:** Issue Jam Finisher to Anjali?; Revoke First Task?.

## Table, modal, sheet or page?

**Medal cards** for one person, paged; issue and revoke in a **dialog** with a reason.

## Data and images kept

Nothing is removed. Person, achievements with issued or available state, type and status filters, reason; issue and revoke.

## Field check

11 of the 11 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `MuidSearchInput`, `Combobox`, `Table`, `ConfirmDialog`, `Textarea`

[Back to the index](../README.md)
