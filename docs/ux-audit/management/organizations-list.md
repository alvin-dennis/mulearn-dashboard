# Manage organizations

| | |
|---|---|
| **Route** | `/dashboard/management/organizations/list` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 8 medium, 3 low |

Three tabs with different place columns. Solid base, no error state.

**What makes this page its own:** A college is a place, so its location reads as one line, not four columns.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Manage organizations, laptop](../assets/existing/code_management_organizations-list.webp)

**Phone**

![Existing: Manage organizations, phone](../assets/existing/code_management_organizations-list-phone.webp)

**Dialog: Add College**

![Existing: Manage organizations, dialog: add college](../assets/existing/code_management_organizations-list.modal-add-college.webp)

**Dialog: Delete School**

![Existing: Manage organizations, dialog: delete school](../assets/existing/code_management_organizations-list.modal-delete.webp)

**Dialog: Edit College**

![Existing: Manage organizations, dialog: edit college](../assets/existing/code_management_organizations-list.modal-edit.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Manage organizations](../assets/proposed/management_organizations-list.light.webp)

### Dark theme

![Proposed, dark: Manage organizations](../assets/proposed/management_organizations-list.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No match | No organizations match | Search by title or code. | Clear search |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | A failed load looks empty. | [`organizations-view.tsx:188`](../../../src/features/organizations/components/organizations-view.tsx#L188) | `QueryErrorState`. |
| 2 | Medium | District, Zone, State and Country take four columns. | [`organizations-view.tsx:88`](../../../src/features/organizations/components/organizations-view.tsx#L88) | One Location cell. |
| 3 | Medium | The form asks Country, State, Zone and District in turn. | [`organizations-view.tsx`](../../../src/features/organizations/components/organizations-view.tsx) | District search that fills in the rest; the same fields stay visible. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **No `h1`, decorative eyebrow, no back link** (MGT-ORG-LIST-01). Title "Organizations" is a `CardTitle` `div` (`organizations-view.tsx:253-255`) under an eyebrow pill "Management" (`:249-252`); no route back to the hub; page metadata says "Organizations List" and the hub card says "Manage Organizations". | `PageHeader title="Organizations"` with breadcrumb; one name across hub card, metadata and heading. | The cited code is unchanged |
| 5 | Medium | **Type tabs are plain buttons with no selected state for assistive tech** (MGT-ORG-LIST-02). Tabs are `<button>`s with colour/underline only (`:280-303`) — no `role="tab"`, `aria-selected`, or `aria-pressed`; container uses `no-scrollbar` ([DS-01](../shared/design-direction.md)). Role Verification copied this strip and added partial ARIA ([`role-verification-client.tsx:40-62`](../../../src/app/%28dashboard%29/dashboard/management/role-verification/role-verification-client.tsx#L40)). State is local (`:177`), so reload always returns to College. | Shadcn `Tabs` styled as underline tabs, `value` bound to `?type=`; share the component with Role Verification. | The cited code is unchanged |
| 6 | Medium | **Generic, unnamed row actions and delete confirmation** (MGT-ORG-LIST-03). Legacy `Table` icon buttons labelled "Edit"/"Delete" ([`Table.tsx:237-275`](../../../src/components/dashboard/table/Table.tsx#L237)); confirmation "Are you sure you want to delete this college? This action cannot be undone." (`organizations-view.tsx:333-335`) without the org's name/code or member count. | `ConfirmDialog variant="destructive" title="Delete {title} ({code})?"`, mention linked members if available and suggest Transfer instead; `aria-label="Delete {title}"`. | The cited code is unchanged |
| 7 | Medium | **Location fields don't cascade; required fields unmarked; Submit disabled without reason** (MGT-ORG-LIST-04). States load independently of the chosen country (`useStatesDropdown(open)`, `:444-445`); District is enabled with an empty list until a State is chosen (`:695-698`); none of Name/Code/Country/State/District shows a required marker; errors are plain `<p>`s without `aria-describedby` (`:566-568`, `:579-581`, `:641-645`, `:683-685`, `:722-726`); Submit is disabled while any dropdown loads (`:537-541`, `:778`) with no explanation; `DialogContent aria-describedby={undefined}` (`:546`). | Load states by country and reset state/district on country change; `disabled={!selectedState}` on District with placeholder "Select a state first"; `*` on required labels; `FormField`/`FormMessage`; show "Loading options…" next to the disabled Submit. | From the second audit |
| 8 | Low | **Affiliation can't be cleared once set** (MGT-ORG-LIST-05). Affiliation `Select` lists only affiliations (`:737-763`) with no "None" option, though the schema allows `null` (`:414`). | Add a "No affiliation" item mapping to `null`. | From the second audit |
| 9 | Low | **Sort can't be reset; "Export CSV" scope unclear; rows options differ from siblings** (MGT-ORG-LIST-06). Sort toggles `col` ↔ `-col` only (`:213-216`) with an unlabeled icon button and no direction indicator (`Thead.tsx:44-51`); Export CSV exports only the active type (`useOrgsCsvDownload(activeTab)`, `:202`) but is labelled generically (`:261-269`); rows-per-page offers 5/10/20/50/100 with default 20 (`:179`, `:311`) vs 10/25/50/100 elsewhere. | `nextSortState`; label "Export {type}s CSV"; standard rows options. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 10 | Medium | **Switching type clears the search filter but the search box still shows the old text** (MGT-ORG-LIST-B1). The tab handler calls `setSearch("")` (`organizations-view.tsx:287-292`), but `SearchBar` keeps its own `search` state ([`SearchBar.tsx:28-38`](../../../src/components/dashboard/table/SearchBar.tsx#L28)), so the box still reads "engineering" while results are unfiltered. - Fix: keep the search across tabs (don't reset), or make `SearchBar` controlled / remount it with `key={activeTab}`. | Either the search persists (box and results agree) or the box is cleared. | The cited code is unchanged |
| 11 | Medium | **Delete modal has no pending state; API failure leaves an unhandled rejection** (MGT-ORG-LIST-B2). Same as MGT-ORG-AFF-B1: `Modal` awaits the click without pending state ([`Modal.tsx:46-56`](../../../src/components/dashboard/table/Modal.tsx#L46)); `handleDeleteRow` awaits `mutateAsync` with no `try/catch` (`:218-222`). | Disabled button while pending; graceful error. | The cited code is unchanged |
| 12 | Low | **List API errors render as "No data to display"** (MGT-ORG-LIST-B3). No error surfaced by page or hook ([`use-organizations.ts:37-49`](../../../src/features/organizations/hooks/use-organizations.ts#L37)) ([DS-11](../shared/states.md)). | Error state. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | College: 5 columns + actions with `min-w` widths (~790 px) fit. |
| Tablet 768×1024 | Company tab: 6 columns ≈ 900 px → horizontal scroll inside `overflow-x-auto` + `min-w-[600px]` + `Table`'s own scroller (`:322-323`) — nested scrollers with hidden scrollbars ([DS-01](../shared/design-direction.md), [DS-14](../shared/tables.md)). |
| Mobile 390×844 | Header buttons wrap; tabs scroll with no affordance; table scroll only; dialog `w-[95vw] max-h-[90vh] overflow-y-auto` — OK, but `overflow-visible` and `overflow-y-auto` are both set on `DialogContent` (`:547`). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Search input unlabeled (shared) | `SearchBar.tsx` | Medium | `aria-label` |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Create / Edit organization | Dialog | Sheet with the same fields |
| Delete organization | Generic | Name it and show the member count |

**Drawn above:** Edit college; Delete Hilltop Institute of Technology?; Add organization.

## Table, modal, sheet or page?

Paged **table** with place stacked in one cell. Create and edit in a **sheet** because of the linked location fields.

## Data and images kept

Nothing is removed. Title, Code, Affiliation, District, Zone, State, Country, type by tab; create, edit, delete, CSV.

## Field check

11 of the 11 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `Tabs`, `Table`, `SearchBar`, `Sheet`, `Combobox`, `ConfirmDialog`, `QueryErrorState`

[Back to the index](../README.md)
