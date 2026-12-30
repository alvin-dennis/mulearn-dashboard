# Locations

| | |
|---|---|
| **Route** | `/dashboard/management/manage-locations` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 4 high, 7 medium, 3 low |

Four tables that depend on one another, each repeating the levels above.

**What makes this page its own:** Places nest, so the page does too: country, state, zone and district open left to right.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Locations, laptop](../assets/existing/code_management_locations.webp)

**Phone**

![Existing: Locations, phone](../assets/existing/code_management_locations-phone.webp)

**Dialog: Add Country**

![Existing: Locations, dialog: add country](../assets/existing/code_management_locations.modal-add-country.webp)

**Dialog: Edit District**

![Existing: Locations, dialog: edit district](../assets/existing/code_management_locations.modal-delete-qatar.webp)

**Dialog: Delete District**

![Existing: Locations, dialog: delete district](../assets/existing/code_management_locations.modal-edit-qatar.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Locations](../assets/proposed/management_locations.light.webp)

### Dark theme

![Proposed, dark: Locations](../assets/proposed/management_locations.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| New state | No zones in Karnataka yet | Add the first one. | Add zone |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | No error state. | [`manage-location-page.tsx:201`](../../../src/features/manage-locations/components/manage-location-page.tsx#L201) | `QueryErrorState`. |
| 2 | Medium | Country, state and zone repeat as columns on every tab. | [`manage-location-page.tsx:332`](../../../src/features/manage-locations/components/manage-location-page.tsx#L332) | One "In" column: "Kerala, India". |
| 3 | Medium | Delete names the place but not what is inside it. | [`manage-location-page.tsx`](../../../src/features/manage-locations/components/manage-location-page.tsx) | "3 zones and 14 districts are in Kerala." |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **Form labels point at non-existent ids; parent selects unlabelled** (MGT-LOC-01). `htmlFor="country"`, `"state"` and `"district"` (the last one on the **Zone** label) don't match any element. The `SelectTrigger`s have no `id` or `aria-label` ([`manage-location-page.tsx:565-580`](../../../src/features/manage-locations/components/manage-location-page.tsx#L565), [`manage-location-page.tsx`](../../../src/features/manage-locations/components/manage-location-page.tsx), [`manage-location-page.tsx`](../../../src/features/manage-locations/components/manage-location-page.tsx)). | Give each trigger an id (`<SelectTrigger id="location-parent">`) and point the label at it. Better, move the form to `Form`/`FormField`/`FormLabel`/`FormControl`, which wires this automatically. | The cited code is unchanged |
| 5 | High | **No validation, required markers or inline errors** (MGT-LOC-02). `useForm` has no resolver or rules ([`manage-location-page.tsx:200-202`](../../../src/features/manage-locations/components/manage-location-page.tsx#L200)). An empty Name, or a missing parent in create mode, is sent as is ([`manage-location-page.tsx`](../../../src/features/manage-locations/components/manage-location-page.tsx)). In edit mode a missing parent makes the submit silently `return` ([`manage-location-page.tsx`](../../../src/features/manage-locations/components/manage-location-page.tsx)) (see B1). The form has no `FormMessage`. | Use a zod schema per level: `label: z.string().trim().min(1, "Name is required")`, with `country`/`state`/`zone` required for the matching level. Show inline `FormMessage`s and mark the labels with `*`. | The cited code is unchanged |
| 6 | Medium | **Level tabs are toggle buttons with lowercase labels and no tab semantics** (MGT-LOC-03). The tabs are `Button`s with `variant` showing the active one, `aria-label={`${tab} tab`}` ("countries tab"), and visible text styled by `capitalize` ([`manage-location-page.tsx:426-441`](../../../src/features/manage-locations/components/manage-location-page.tsx#L426)). There is no `tablist` or `aria-selected`. The row hides its scrollbar (`no-scrollbar`). | Use shadcn `Tabs` with the triggers Countries / States / Zones / Districts, and put the count in each label. | The cited code is unchanged |
| 7 | Medium | **Edit dialog shows stale read-only ancestors and can only change the direct parent** (MGT-LOC-04). For a district, Country and State appear as disabled inputs taken from the row ([`manage-location-page.tsx:177-185`](../../../src/features/manage-locations/components/manage-location-page.tsx#L177), [`manage-location-page.tsx`](../../../src/features/manage-locations/components/manage-location-page.tsx)), while Zone is editable ([`manage-location-page.tsx`](../../../src/features/manage-locations/components/manage-location-page.tsx)). Picking a zone in another state leaves the read-only State and Country showing the old values. The zone list isn't filtered by the current state either. | Use cascading selects (Country → State → Zone) that filter each list by the one above. Or show the full path of the chosen parent under the select ("Kerala › India"). | The cited code is unchanged |
| 8 | Medium | **Audit columns take half of the table** (MGT-LOC-05). Every level appends Created On / Created By / Updated By / Updated On ([`manage-location-page.tsx:305-336`](../../../src/features/manage-locations/components/manage-location-page.tsx#L305)). Districts show 8 data columns + Sl.no + Actions. | Show a single "Updated" column ("2 Mar 2026 · by Anu") and hide it below `lg`. Move the full audit trail into the edit dialog footer. | The cited code is unchanged |
| 9 | Low | **Page naming and missing error state** (MGT-LOC-06). The title is "Location Management" ([`manage-location-page.tsx:407-409`](../../../src/features/manage-locations/components/manage-location-page.tsx#L407)), while the card says "Locations" and the metadata says "Manage Locations" ([`page.tsx:7`](../../../src/app/%28dashboard%29/dashboard/management/manage-locations/page.tsx#L7)). There is no `h1` ([DS-03](../shared/design-direction.md)). Query errors render "No data to display", because `currentQuery.isError` is never read ([`manage-location-page.tsx`](../../../src/features/manage-locations/components/manage-location-page.tsx); [DS-11](../shared/states.md)). | `PageHeader title="Locations"`, and `QueryErrorState` when `currentQuery.isError`. | The cited code is unchanged |
| 10 | Low | **Dialog can't scroll its content** (MGT-LOC-07). `DialogContent` has `overflow-visible max-h-[90vh]` ([`manage-location-page.tsx:499-502`](../../../src/features/manage-locations/components/manage-location-page.tsx#L499)), so content taller than 90vh (district edit with read-only Country + State + Zone select + buttons) spills out instead of scrolling. | Use `overflow-y-auto`. The Select popover is already `position="popper"` and renders in a portal, so `overflow-visible` isn't needed. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 11 | High | **Edit with no parent selected silently does nothing** (MGT-LOC-B1). `if (activeTab === "states" && !country) return;` ([`manage-location-page.tsx:257-265`](../../../src/features/manage-locations/components/manage-location-page.tsx#L257)) exits with no message and the dialog stays open. | Replace the early returns with form validation (MGT-LOC-02). Match the existing parent by id, not by label. | The cited code is unchanged |
| 12 | Medium | **Save/Update button can be clicked repeatedly** (MGT-LOC-B2). The button is disabled only while the dropdowns load (`disabled={isDropdownLoading}`, [`manage-location-page.tsx:688-698`](../../../src/features/manage-locations/components/manage-location-page.tsx#L688)). `formState.isSubmitting` isn't used, so duplicate locations can be created. | `disabled={isDropdownLoading \|\| formState.isSubmitting}`, with the label "Saving…". | The cited code is unchanged |
| 13 | Medium | **Switching level tabs leaves stale search text and sort key** (MGT-LOC-B4). The tab click clears the `search` state ([`manage-location-page.tsx:431-435`](../../../src/features/manage-locations/components/manage-location-page.tsx#L431)), but `SearchBar` keeps its own internal input value ([`SearchBar.tsx:76-80`](../../../src/components/dashboard/table/SearchBar.tsx#L76)). The box still shows "Ernakulam" while the list is unfiltered. `sortBy` isn't reset, so `zone` is sent as the sort key to the countries endpoint. | Reset `sortBy` on tab change and give `TableTop` a `key={activeTab}` so the search input remounts empty. | The cited code is unchanged |
| 14 | Low | **Sorting never toggles to descending** (MGT-LOC-B3). `onIconClick={(column) => { setSortBy(column); … }}` always sets the ascending key ([`manage-location-page.tsx:473-476`](../../../src/features/manage-locations/components/manage-location-page.tsx#L473)). Every other management table toggles `-column`. | `setSortBy((prev) => (prev === column ? `-${column}` : column))`. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Districts (10 columns) only just fits next to the sidebar. |
| Tablet 768×1024 | Districts and Zones scroll horizontally, with the hidden scrollbar ([DS-01](../shared/design-direction.md)). |
| Mobile 390×844 | The header stacks and "Add …" goes full width (good). The tab row scrolls with no affordance. The table is mostly off-screen. The dialog is `w-[95vw] max-w-md` (good) but can't scroll (MGT-LOC-07). |

Recommended: below `md`, show a list row per location: name bold, full path muted ("Ernakulam · Central zone · Kerala · India"), and a `⋯` menu.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Row actions labelled with item name | [`manage-location-page.tsx:383`](../../../src/features/manage-locations/components/manage-location-page.tsx#L383), [`manage-location-page.tsx`](../../../src/features/manage-locations/components/manage-location-page.tsx) | — | No change needed |
| Delete dialog names the item and shows pending | [`manage-location-page.tsx:712-741`](../../../src/features/manage-locations/components/manage-location-page.tsx#L712) | — | No change needed |

## Modals and sheets

**Drawn above:** Add district; Delete Ernakulam?.

## Table, modal, sheet or page?

**Columns** that open left to right on a laptop, one level at a time on a phone. Add and edit in a **dialog**: one field.

## Data and images kept

Nothing is removed. Countries, States, Zones, Districts with name, parent, created and updated by and on; add, edit, delete.

## Field check

7 of the 15 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Manage Locations; Created On; Created By; Updated By; Updated On; Confirm delete; Location Management; Are you sure you want to delete.

## Components

- **Reuse as they are:** `Tabs`, `Table`, `SearchBar`, `Dialog`, `Combobox`, `ConfirmDialog`, `QueryErrorState`
- **New shared component:** `ColumnBrowser` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
