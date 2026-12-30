# Manage interns

| | |
|---|---|
| **Route** | `/dashboard/management/manage-interns` |
| **Score today** | 4/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 4 high, 9 medium, 3 low |

Role-play wording and doubled controls around a sensible table.

**What makes this page its own:** The directory opens on who needs attention, then everyone else, face first, with time left on their internship.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Manage interns, laptop](../assets/existing/code_management_interns.webp)

**Phone**

![Existing: Manage interns, phone](../assets/existing/code_management_interns-phone.webp)

**Dialog: Edit Intern**

![Existing: Manage interns, dialog: edit intern](../assets/existing/code_management_interns.modal-edit-intern.webp)

**Dialog: Onboard Intern**

![Existing: Manage interns, dialog: onboard intern](../assets/existing/code_management_interns.modal-onboard-intern.webp)

**Dialog: Remove Intern**

![Existing: Manage interns, dialog: remove intern](../assets/existing/code_management_interns.modal-remove-from-program.webp)

**Dialog: Set Active**

![Existing: Manage interns, dialog: set active](../assets/existing/code_management_interns.modal-set-active.webp)

**Dialog: Intern details**

![Existing: Manage interns, dialog: intern details](../assets/existing/code_management_interns.modal-view-intern.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Manage interns](../assets/proposed/management_interns.light.webp)

### Dark theme

![Proposed, dark: Manage interns](../assets/proposed/management_interns.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No match | No interns match | Try another team or status. | Clear filters |
| No interns | No interns yet | Onboard the first one with their muid. | Onboard intern |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | "Oversee the realm of active learners" and "Search heroes…". | [`manage-interns-client.tsx:321`](../../../src/app/%28dashboard%29/dashboard/management/manage-interns/manage-interns-client.tsx#L321). Also in the second audit (MGT-INT-01) | "Interns and their teams", "Search interns". |
| 2 | High | Failed loads look like no interns. | [`manage-interns-client.tsx`](../../../src/app/%28dashboard%29/dashboard/management/manage-interns/manage-interns-client.tsx) | `QueryErrorState`. |
| 3 | High | The overdue count is red text on the blue Appraisal button. Measured contrast is 1.05 to 1, so it can't be read; 4.5 to 1 is the minimum. | [`manage-interns-client.tsx:374`](../../../src/app/%28dashboard%29/dashboard/management/manage-interns/manage-interns-client.tsx#L374) | Put the count in a white badge with dark red text, or next to the button. |
| 4 | Medium | Two "rows per page" controls. | [`manage-interns-client.tsx:442`](../../../src/app/%28dashboard%29/dashboard/management/manage-interns/manage-interns-client.tsx#L442) | One, in the footer. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | High | **Onboard dialog's user search is a custom combobox that keyboard users cannot complete** (MGT-INT-07). "Select User" is a free `Input` + absolutely positioned result list (`onboard-dialog.tsx:300-366`). Results are selected via `onMouseDown` only; the popover closes 200 ms after the input blurs (`:306-308`), so tabbing towards a result closes the list. No `role="combobox"`/`listbox`, no arrow-key support; the `Label` is not associated with the input (`:265`). Required-field validation is toast-only (`:164-176`, [DS-15](../shared/forms.md)). | Replace with the shadcn `Command`-in-`Popover` combobox already used elsewhere (`Combobox` in `src/components/ui`), with async search; associate the label (`htmlFor`/`id`) and show validation with inline `FormMessage` under each field. | The cited code is unchanged |
| 6 | Medium | **Five equal primary buttons; sub-page navigation disguised as actions** (MGT-INT-02). "Onboard Intern", "Timesheets", "Leaves", "Tasks", "Teams" are all `<Button size="lg" variant="default" className="… shadow-lg">` (`:319-367`). Four of them are navigation links rendered as `<Link><Button/></Link>`, i.e. a `<button>` nested in an `<a>` (invalid interactive nesting). | Keep only "Onboard intern" as a primary button. Add a shared intern sub-nav (underline tabs, same component as Role Verification's tablist) rendered on all five intern pages: `Directory · Timesheets · Leaves · Tasks · Teams`, each a plain `Link` styled as a tab with `aria-current="page"`. Use `<Button asChild><Link/></Button>` wherever a link must look like a button. | From the second audit |
| 7 | Medium | **Row actions are icon-only with `title` only; "Remove" uses the same Shield icon as "Inactive"** (MGT-INT-03). View / Edit / Set Active / Remove buttons (`:583-620`) have no `aria-label`, only `title`. The destructive "Remove from program" button uses `<Shield>` (`:619`), the same icon used for the "Inactive" status badge (`:102`) and the "Inactive" stat card (`interns-stats.tsx:93`). | Render all four with `RowActionButton` (`label="View {name}"`, etc.); use `UserMinus` (tone `destructive`) for Remove and `UserCheck` (tone `success`) for Set Active. | The cited code is unchanged |
| 8 | Medium | **Sortable column headers are not keyboard-operable and expose no sort state** (MGT-INT-04). Sorting is an `onClick` on the `<th>` (`:631-638`) with no `button`, `tabIndex`, key handler or `aria-sort`. Direction is shown only by a 12 px arrow icon coloured `text-brand-blue` (`:646-651`). | Put a `<button type="button">` inside the `th` containing the label + icon, set `aria-sort="ascending\|descending\|none"` on the `th`. Better: extract one `SortableTh` component and reuse it on the five intern pages. | From the second audit |
| 9 | Medium | **Search is placeholder-only; clear button has no accessible name** (MGT-INT-05). The search `Input` has no label or `aria-label` (`:393-401`); the "×" clear `<button>` contains only an icon and has no `aria-label` (`:403-412`). The three filter `Select`s also have no label (placeholder only) (`:452-455`, `:495`) ([DS-15](../shared/forms.md)). | `aria-label="Search interns by name or MUID"` on the input, `aria-label="Clear search"` on the clear button, `aria-label="Filter by status\|team\|role"` on each `SelectTrigger`. | From the second audit |
| 10 | Medium | **Status reason is only available as a hover tooltip** (MGT-INT-06). Why an intern is "At Risk" / "Inactive" is stored in `status_reason` but shown only via `<span title={row.status_reason}>` around the badge (`:279`). | Show the reason as a second line under the badge (`text-xs text-muted-foreground line-clamp-1`) for non-ACTIVE rows, or a `Tooltip` on a focusable info icon with `aria-label`. | From the second audit |
| 11 | Low | **Bespoke glass toolbar, colour-coded filter text and custom Export button** (MGT-INT-08). Toolbar uses `bg-card/40 backdrop-blur-md … rounded-2xl shadow-md` (`:388`) unlike the shared `TableTop`; the status `SelectTrigger` turns its own text `text-warning`/`text-success` (`:453`, `:110-116`) ([DS-05](../shared/buttons-and-colour.md)); Export CSV has a one-off `border-2 border-brand-blue … hover:bg-linear-to-r` style (`:560`); "Intern Lead" badge uses raw `text-amber-500` (`:260`, `:510`) and the select item uses a ⭐ emoji (`:512`) ([DS-08](../shared/design-direction.md), [DS-12](../shared/design-direction.md), [DS-13](../shared/design-direction.md)). | Use `TableTop` (or at least its classes), neutral `SelectTrigger` text, `Button variant="outline"` for Export, `Badge variant="warning"` + `Crown` icon for Intern Lead, remove the emoji. | From the second audit |
| 12 | Low | **Stats copy contradicts table semantics; 5-card grid leaves an orphan** (MGT-INT-09). The "Inactive" stat says "Deactivated accounts" (`interns-stats.tsx:88-94`) while the table code treats INACTIVE as "still a member, marked inactive" (`manage-interns-client.tsx:579`). Grid is `md:grid-cols-2 lg:grid-cols-5` (`interns-stats.tsx:59`), so 768–1023 px shows 2+2+1. | Description "Marked inactive, still enrolled"; grid `sm:grid-cols-3 lg:grid-cols-5` or make Total span 2 at `md`. | File changed since; recheck when you fix it |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 13 | Medium | **Role filter only filters the current page and collapses pagination to one page** (MGT-INT-B1). Rows are filtered client-side from the current server page only (`manage-interns-client.tsx:193-200`); `displayedTotalPages` becomes `ceil(rows.length / perPage)` = 1 (`:205-209`), so Next is disabled and leads on other pages are unreachable while the footer claims "out of N entries" with N = rows on this page. - Fix: send the role as a server filter, or hide the Role filter until the API supports it. | All intern leads, paginated. | Rechecked in today's code: still there |
| 14 | Medium | **Bulk selection survives page, search and filter changes; Reassign acts on invisible rows** (MGT-INT-B2). `selected` is never cleared on `setPage`/filter/search (`:143`, `:161-170`); `ReassignDialog` receives all ids (`:695-703`). There is no select-all checkbox in the header (`Label: ""`, `:217`) and no list of who is selected. - Fix: clear `selected` whenever page/filters/search change, or show a "3 selected · Clear" chip bar listing names. | Selection is scoped to visible rows or clearly listed. | From the second audit |
| 15 | Medium | **List API errors render as "No data to display"** (MGT-INT-B4). Only `data`/`isLoading` are read (`:152`); the hook neither throws nor toasts ([`use-manage-interns.ts:39-44`](../../../src/features/intern/hooks/use-manage-interns.ts#L39)), and the global `QueryClient` has no error handler ([`providers.tsx:17-36`](../../../src/app/providers.tsx#L17)), so the `ErrorBoundary` never triggers and `Table` shows its empty message ([`Table.tsx:303-307`](../../../src/components/dashboard/table/Table.tsx#L303)) ([DS-11](../shared/states.md)). | Error state with retry (`InlineErrorFallback`). | Rechecked in today's code: still there |
| 16 | Low | **Export CSV ignores search, role and sort** (MGT-INT-B3). Only `{ status, team_id }` is passed (`:146-149`, `:557`). | CSV of the visible result set. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Toolbar fits on one row (`lg:flex-row`). 7 data columns + Sl.no + actions fit. |
| Tablet 768×1024 | Header buttons wrap to 2 rows; stats grid 2+2+1 (MGT-INT-09); filters go to a row of three 160 px selects + Export; table likely scrolls horizontally with hidden scrollbar ([DS-01](../shared/design-direction.md), [DS-14](../shared/tables.md)) — `Table` adds a non-interactive fake scroll thumb ([`Table.tsx:287-299`](../../../src/components/dashboard/table/Table.tsx#L287)). |
| Mobile 390×844 | Five `size="lg"` buttons stack into ~3 rows before any content; filters become a 2-col grid with the third select alone; table is horizontal scroll only, no card layout ([DS-14](../shared/tables.md)); row icon buttons are `icon-sm` (< 44 px, [DS-09](../shared/forms.md)). |

Recommended: shared intern sub-nav as a horizontally scrollable tab row; below `md` render each intern as a two-line card (name + status chip / team · tenure) with a ⋯ `DropdownMenu` (`aria-label="Actions for {name}"`).

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Status filter/text colours on tints | `:453`, [DS-05](../shared/buttons-and-colour.md) | Low | Neutral text |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Onboard Intern | Single and bulk tabs | Keep |
| Edit, Reassign, Reason | Three dialogs | Keep as short dialogs opened from the sheet |

**Drawn above:** Onboard interns; Kiran Das; Remove Intern?; Edit Intern; Reassign 3 interns; Import from a file.

## Table, modal, sheet or page?

Paged **table** with bulk actions. Onboarding is a **dialog**; one intern opens in a **sheet**; removal uses `ConfirmDialog`.

## Data and images kept

Nothing is removed. Name, muid, team, Lead mark, roles, status (Active, At Risk, On Leave, Inactive) with reason, join and end dates, days left, previous teams with exit reason; filters by status and role, include former, CSV export; onboard one or many, reassign team, edit, remove.

## Field check

37 of the 45 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** All Statuses; Manage profiles and track progress; Rows per page; Select at most; Tenure state; Not in a team (deactivated); None.

## Components

- **Reuse as they are:** `StatCard`, `Table`, `Select`, `Badge`, `Sheet`, `Dialog`, `MuidSearchInput`, `QueryErrorState`

[Back to the index](../README.md)
