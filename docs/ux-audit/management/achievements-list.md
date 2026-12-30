# Achievements list

| | |
|---|---|
| **Route** | `/dashboard/management/manage-achievements/list` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 2 high, 8 medium, 2 low |

Achievements are visual, yet the list shows four text columns.

**What makes this page its own:** You manage badges by looking at badges: a wall of medals, with their rules one line below.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Achievements list, laptop](../assets/existing/code_management_achievements-list.webp)

**Phone**

![Existing: Achievements list, phone](../assets/existing/code_management_achievements-list-phone.webp)

**Dialog: Create Achievement**

![Existing: Achievements list, dialog: create achievement](../assets/existing/code_management_achievements-list.modal-create-achievement.webp)

**Dialog: Delete Achievement**

![Existing: Achievements list, dialog: delete achievement](../assets/existing/code_management_achievements-list.modal-delete.webp)

**Dialog: Edit Achievement**

![Existing: Achievements list, dialog: edit achievement](../assets/existing/code_management_achievements-list.modal-edit.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Achievements list](../assets/proposed/management_achievements-list.light.webp)

### Dark theme

![Proposed, dark: Achievements list](../assets/proposed/management_achievements-list.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No achievements yet | Create the first badge learners can earn. | New achievement |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | No error state. | [`achievements-table.tsx:198`](../../../src/features/achievements/components/achievements-table.tsx#L198) | `QueryErrorState`. |
| 2 | Medium | The form spells the credential service "QSeverse" and "Qseverse". | [`achievement-form-dialog.tsx:371`](../../../src/features/achievements/components/achievement-form-dialog.tsx#L371) | One spelling, with a short explanation. |
| 3 | Medium | An 817-line form in a dialog. | [`achievement-form-dialog.tsx`](../../../src/features/achievements/components/achievement-form-dialog.tsx) | Same fields in a sheet with a live preview. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **No page `h1`, no way back to the hub** (MGT-ACH-LIST-01). The page wrapper renders only `<AchievementsTable />` ([`page.tsx:13-17`](../../../src/app/%28dashboard%29/dashboard/management/manage-achievements/list/page.tsx#L13)); the panel's title is `<h2>` ([`achievements-table.tsx:198`](../../../src/features/achievements/components/achievements-table.tsx#L198)). There is no back link or breadcrumb. | Use `PageHeader` (title "Achievements", action = Create button) with a "‹ Manage Achievements" back link, or the shared module layout proposed in MGT-ACH-01. | The cited code is unchanged |
| 5 | Medium | **Search box has no label** (MGT-ACH-LIST-02). `<Input placeholder="Search achievements..." />` with no `<Label>` or `aria-label` ([`achievements-table.tsx:214-219`](../../../src/features/achievements/components/achievements-table.tsx#L214)) ([DS-15](../shared/forms.md)). | Add `aria-label="Search achievements by name"` and a leading `Search` icon like the other admin tables. | The cited code is unchanged |
| 6 | Medium | **Table hides Active status and Type; inactive achievements look live** (MGT-ACH-LIST-03). Columns are icon, Name, Level Based, Has VC, Created On ([`achievements-table.tsx:25-31`](../../../src/features/achievements/components/achievements-table.tsx#L25)). The form lets admins set **Active** ("Make this achievement visible and earnable", [`achievement-form-dialog.tsx:766-788`](../../../src/features/achievements/components/achievement-form-dialog.tsx#L766)) and **Type**, but neither is shown, and there is no filter for them. "Has VC" is jargon next to the form's "Verifiable Credential". | Columns: icon · Name (with Type as muted second line) · Status chip (Active / Inactive, text + icon, not colour-only) · Level · Credential (VC) · Created. Add a Status filter `Select` ("All / Active / Inactive") next to search. Rename "Has VC" → "Credential". | The cited code is unchanged |
| 7 | Medium | **Forced 800px table inside two nested scroll containers** (MGT-ACH-LIST-05). The table is wrapped in `overflow-x-auto` → `min-w-[800px]` ([`achievements-table.tsx:222-223`](../../../src/features/achievements/components/achievements-table.tsx#L222)), and `ReusableTable` adds its own `overflow-x-auto` container ([`Table.tsx:150`](../../../src/components/dashboard/table/Table.tsx#L150)). On a 390px screen half the table (Created On + Actions) sits off-screen with no visible scrollbar ([DS-01](../shared/design-direction.md), [DS-14](../shared/tables.md)). | Drop the outer wrapper and `min-w-[800px]`. Under `md`, render each achievement as a row card: icon + name + status chip on line 1, "Level · VC · created" muted on line 2, and a `⋯` `DropdownMenu` (`aria-label="Actions for {name}"`) with Edit/Delete. | The cited code is unchanged |
| 8 | Medium | **Failed load looks like an empty catalogue** (MGT-ACH-LIST-06). Only `data` and `isLoading` are read from `useAchievements()` ([`achievements-table.tsx:34`](../../../src/features/achievements/components/achievements-table.tsx#L34)); on error the table shows "No data to display" ([DS-11](../shared/states.md)). | Read `isError`/`refetch` and render `InlineErrorFallback` ("Couldn't load achievements" + Retry) instead of the table. | The cited code is unchanged |
| 9 | Medium | **Icon field: no programmatic label, toggle state not exposed** (MGT-ACH-LIST-07). "Icon" is a `<span>` ([`achievement-form-dialog.tsx:505-508`](../../../src/features/achievements/components/achievement-form-dialog.tsx#L505)); the URL `Input` beneath it has only a placeholder (lines 547-553). The URL/Upload switch is two plain `<button>`s whose selected state is shown by colour only, no `aria-pressed` (lines 511-536). Level and icon-file errors are bare `<p>` (lines 651-655, 729-733) not tied to their controls. | Make the caption a `<Label htmlFor="achievement-icon-url">`; render the mode switch as a shadcn `ToggleGroup type="single"` with `aria-label="Icon source"`; show errors through `FormMessage` (use `form.setError` instead of local `levelError`/`iconFileError` state). | The cited code is unchanged |
| 10 | Low | **Whole list rendered at once, no pagination** (MGT-ACH-LIST-04). `page={1}` and `perPage={filteredAndSorted.length \|\| 1}` ([`achievements-table.tsx:228-229`](../../../src/features/achievements/components/achievements-table.tsx#L228)) with empty `<div />` children where pagination would go (lines 236-237), so every achievement (with its icon image) renders in one long table. | Paginate client-side at 25 rows with the shared `Pagination`, or make the `thead` `sticky top-0 bg-card`. | The cited code is unchanged |
| 11 | Low | **Turning QSeverse off silently wipes the whole form** (MGT-ACH-LIST-08). `handleQSeverseToggle(false)` calls `form.reset(emptyFormValues)` ([`achievement-form-dialog.tsx:192-198`](../../../src/features/achievements/components/achievement-form-dialog.tsx#L192)), erasing anything typed — including description and manual edits — with no warning or undo. | Only clear the values the template supplied (keep user-typed fields), or ask "Clear the template values?" with `ConfirmDialog` when the form is dirty. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 12 | High | **With a QSeverse template active, a field the template left empty locks itself after the first keystroke** (MGT-ACH-LIST-B1). Lock flags are computed from the **current** value, not from what the template supplied: `isTypeLocked = isTemplateActive && !!watchedType` (lines 170-175). The first character makes `watchedType` truthy, so the input becomes `disabled` (line 493) and the admin can't finish typing or correct it. Same for Name (433), Tags (474), Icon (514, 551, 587) and the VC switch once turned on (757). | The comment says fields the template didn't fill "must stay editable so the admin can still fill it in manually" ([`achievement-form-dialog.tsx:167-169`](../../../src/features/achievements/components/achievement-form-dialog.tsx#L167)). | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Table fits; long catalogue scrolls without sticky header (LIST-04). |
| Tablet 768×1024 | 800px minimum forces slight horizontal scroll inside the `container` padding; hidden scrollbar ([DS-01](../shared/design-direction.md)). |
| Mobile 390×844 | Header stacks and Create becomes full-width (good, [`achievements-table.tsx`](../../../src/features/achievements/components/achievements-table.tsx)); table needs ~2× screen width, actions off-screen (LIST-05). Dialog `sm:max-w-lg` with inner `max-h-[60vh]` scroll is usable, but the scroll area has no visible scrollbar ([DS-01](../shared/design-direction.md)). Row action buttons are 32px ([DS-09](../shared/forms.md)). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| No `h1` | [`achievements-table.tsx:198`](../../../src/features/achievements/components/achievements-table.tsx#L198) | Medium | `PageHeader` |
| Search input unlabelled | [`achievements-table.tsx:214`](../../../src/features/achievements/components/achievements-table.tsx#L214) | Medium | `aria-label` |
| Icon URL input unlabelled; mode toggle colour-only | [`achievement-form-dialog.tsx:505-553`](../../../src/features/achievements/components/achievement-form-dialog.tsx#L505) | Medium | `Label htmlFor`, `ToggleGroup` |
| Sort buttons in `THead` are icon-only with no name/`aria-sort` | [`Thead.tsx:43-51`](../../../src/components/dashboard/table/Thead.tsx#L43) | Medium | Shared fix: `aria-label="Sort by {Label}"`, `aria-sort` on `th` |
| Edit/Delete icon buttons have `sr-only` text and tooltips | [`achievements-table.tsx:162-186`](../../../src/features/achievements/components/achievements-table.tsx#L162) | — | Good; keep |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Create / Edit | Long dialog | Sheet with preview |
| Delete | Names the achievement | Keep; add how many people have it, if known |

**Drawn above:** Edit achievement; Icon and template; Icon from a link.

## Table, modal, sheet or page?

**Medal cards**, paged, with a table view kept for sorting. Create and edit in a **sheet**.

## Data and images kept

Nothing is removed. Icon, Name, Level Based, Has VC, Created On, active; form: template, name, description, tags, type, level, credential, active, icon by URL or upload.

## Field check

18 of the 19 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** JPG, PNG, GIF, WebP, SVG — max.

## Components

- **Reuse as they are:** `Table`, `Avatar`, `Badge`, `Sheet`, `Form`, `TagInput`, `ConfirmDialog`

[Back to the index](../README.md)
