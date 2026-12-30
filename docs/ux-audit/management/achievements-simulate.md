# Simulate achievements

| | |
|---|---|
| **Route** | `/dashboard/management/manage-achievements/simulate` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 6 medium, 3 low |

A valuable safety check that ends in a block called "Debug Info".

**What makes this page its own:** Rings show how close someone is, so "not yet" always comes with "how far".

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Simulate achievements, laptop](../assets/existing/code_management_achievements-simulate.webp)

**Phone**

![Existing: Simulate achievements, phone](../assets/existing/code_management_achievements-simulate-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Simulate achievements](../assets/proposed/management_achievements-simulate.light.webp)

### Dark theme

![Proposed, dark: Simulate achievements](../assets/proposed/management_achievements-simulate.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Start | Pick a person to test | Nothing is saved or issued. | Search |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | "Debug Info" and 10px text. | [`simulation-panel.tsx:211`](../../../src/features/achievements/components/simulation-panel.tsx#L211) | "Technical details", closed by default, 12px. |
| 2 | Medium | The result needs a plain answer first. | [`simulation-panel.tsx:221`](../../../src/features/achievements/components/simulation-panel.tsx#L221) | "Not yet: needs 120 more karma." |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | High | **User search has no label and no combobox semantics** (MGT-ACH-SIM-02). The only primary input has no visible or programmatic label — just `placeholder="Search user by MuID"` ([`simulation-panel.tsx:413-426`](../../../src/features/achievements/components/simulation-panel.tsx#L413)). The results popup is a plain `div` of `button`s (427-475): no `role="combobox"`/`listbox`, no `aria-expanded`/`aria-controls`, no arrow-key navigation, and results aren't announced. The popup closes on a 150ms `onBlur` timer (line 423), so tabbing from the input to the first result closes the list before focus lands. | Build one shared `UserSearchCombobox` on shadcn `Command` inside a `Popover` (cmdk supplies listbox semantics and arrow keys), with `<Label htmlFor>` "User". Reuse it on Issue/Revoke and Logs. | The cited code is unchanged |
| 4 | Medium | **No page `h1`, no way back** (MGT-ACH-SIM-01). Title is `<h2>` ([`simulation-panel.tsx:400`](../../../src/features/achievements/components/simulation-panel.tsx#L400)); page has no back link ([`page.tsx:13-17`](../../../src/app/%28dashboard%29/dashboard/management/manage-achievements/simulate/page.tsx#L13)). | Module tab shell (MGT-ACH-01). | The cited code is unchanged |
| 5 | Medium | **Results are an unsorted wall of cards with no summary or filter** (MGT-ACH-SIM-03). Every achievement renders as a 20px-padded card in API order ([`simulation-panel.tsx:552-561`](../../../src/features/achievements/components/simulation-panel.tsx#L552), card at 130-134). No counts ("5 eligible, 12 in progress"), no filter by status, no search, no grouping. Eligible items — the ones an admin usually came to check — can be anywhere in the list. | Add a summary bar of four count buttons acting as filters (`Eligible 5 · Claimed 3 · In progress 12 · Not eligible 20`, `aria-pressed`), a name search, and sort Eligible → In progress (by % desc) → Claimed → Not eligible. Use compact rows (`p-3`) instead of `p-5 rounded-2xl` cards. | The cited code is unchanged |
| 6 | Medium | **Errors look like "no results"** (MGT-ACH-SIM-04). `useSimulation` errors are ignored ([`simulation-panel.tsx:387-391`](../../../src/features/achievements/components/simulation-panel.tsx#L387)); a failure shows "No results for this user." (545-551). Debug-info failures are toast-only (111-116) ([DS-11](../shared/states.md)). | `InlineErrorFallback` ("Couldn't run the simulation" + Retry) on `isError`. | The cited code is unchanged |
| 7 | Low | **Debug Info: 10px headings and raw UUIDs** (MGT-ACH-SIM-05). Debug tables list "IG ID" and "Skill ID" as truncated UUIDs ([`simulation-panel.tsx:233,`](../../../src/features/achievements/components/simulation-panel.tsx#L233)) with `text-[10px]` section headings (221, 267, 313). All three tables (IG karma, streaks, skills) show regardless of which rule type the achievement uses. | Show IG/skill names; headings `text-xs font-semibold`; show only the table relevant to the achievement's rule type, with others behind "Show all data". | The cited code is unchanged |
| 8 | Low | **Confusing "completed" progress line and no re-run** (MGT-ACH-SIM-06). When `current >= required`, the card shows "**required** / required (Completed)" and separately "Current: 1,234" ([`simulation-panel.tsx:159-175`](../../../src/features/achievements/components/simulation-panel.tsx#L159)) — the left figure is not the user's value. Once a user is selected the Simulate button is hidden (line 509) and there's no Refresh, so re-checking after a rule change means clearing and re-searching the user. | Show "1,234 / 1,000 · Completed". Keep a "Re-run" button (`RotateCcw` + text) next to the selected-user chip that calls `refetch()`. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 9 | Medium | **"Simulate" button can never be used** (MGT-ACH-SIM-B1). `muid` comes only from `selectedUser` (line 377), so with nothing picked it's `""` and the button is `disabled` (line 512); once a user is picked the button is not rendered (line 509). Enter does nothing (no `<form>`/`onKeyDown`). The only path is clicking a dropdown result — the button is dead UI. | Simulation runs for the typed MuID (the empty state says "Enter a MuID above…", [`simulation-panel.tsx:527-530`](../../../src/features/achievements/components/simulation-panel.tsx#L527)). | The cited code is unchanged |
| 10 | Low | **Results disappear into skeletons on every background refetch** (MGT-ACH-SIM-B2). Rendering gates on `isLoading \|\| isFetching` ([`simulation-panel.tsx:538-555`](../../../src/features/achievements/components/simulation-panel.tsx#L538)), so any background `isFetching` replaces the list (and collapses any open Debug Info) with three skeletons. Depends on the project's TanStack `refetchOnWindowFocus` default. | Existing results stay visible while refreshing. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Search limited to `max-w-md`; result cards span the full container width, so short names sit far from their status chip on wide screens. Consider `max-w-3xl` for results. |
| Tablet 768×1024 | Fine. |
| Mobile 390×844 | Search + button row is `flex items-end` without wrap (line 408): the 44px-tall "Simulate" button squeezes the input. Debug tables are inside `overflow-hidden` rounded wrappers ([`simulation-panel.tsx`](../../../src/features/achievements/components/simulation-panel.tsx)); shadcn `Table` has its own `overflow-auto`, so they scroll, but with no visible scrollbar ([DS-01](../shared/design-direction.md)). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Unlabelled search, custom dropdown without ARIA/keyboard, blur timer closes on Tab | [`simulation-panel.tsx:413-475`](../../../src/features/achievements/components/simulation-panel.tsx#L413) | High | `Command`-based combobox + `Label` |
| Progress bar is a bare `div` with no `role="progressbar"`/`aria-valuenow` | [`simulation-panel.tsx:69-80`](../../../src/features/achievements/components/simulation-panel.tsx#L69) | Medium | Use shadcn `Progress` with `aria-label="{name} progress"` |
| Debug toggle has no `aria-expanded` | [`simulation-panel.tsx:196-212`](../../../src/features/achievements/components/simulation-panel.tsx#L196) | Low | `aria-expanded={expanded}` + `aria-controls` |
| Status chips tinted-text ([DS-05](../shared/buttons-and-colour.md)); progress `transition-all duration-500` without reduced-motion ([DS-02](../shared/design-direction.md)) | [`simulation-panel.tsx:47-66,`](../../../src/features/achievements/components/simulation-panel.tsx#L47) | Low | Token fix; `motion-reduce:transition-none` |
| `text-[10px]` headings | [`simulation-panel.tsx:221`](../../../src/features/achievements/components/simulation-panel.tsx#L221) | Low | `text-xs` |

## Table, modal, sheet or page?

Page with a person picker and result **cards**.

## Data and images kept

Nothing is removed. User, results by Eligible, Claimed, In Progress, Not Eligible; interest group karma, streaks, skill progress, completed tasks.

## Field check

15 of the 18 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** IG ID; Task Count; Skill ID.

## Components

- **Reuse as they are:** `MuidSearchInput`, `Combobox`, `Alert`, `Card`, `Button`

[Back to the index](../README.md)
