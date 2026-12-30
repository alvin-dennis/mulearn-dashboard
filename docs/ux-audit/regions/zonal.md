# Zonal dashboard

| | |
|---|---|
| **Route** | `/dashboard/zonal` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 7 medium, 5 low |

Useful numbers and lists, two scrolls apart, with campus leads' phone numbers in the open table.

**What makes this page its own:** A zone at a glance, then its districts as bars, so the weakest one is as easy to spot as the best.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Zonal dashboard, laptop](../assets/existing/code_regions_zonal.webp)

**Phone**

![Existing: Zonal dashboard, phone](../assets/existing/code_regions_zonal-phone.webp)

**Tab: colleges**

![Existing: Zonal dashboard, tab: colleges](../assets/existing/code_regions_zonal.tab-colleges.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Zonal dashboard](../assets/proposed/regions_zonal.light.webp)

### Dark theme

![Proposed, dark: Zonal dashboard](../assets/proposed/regions_zonal.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | No error state on either table. | [`zonal-view.tsx`](../../../src/features/zonal/components/zonal-view.tsx) | `QueryErrorState`. |
| 2 | Medium | Lead Number is printed for every college. | [`zonal-view.tsx:168`](../../../src/features/zonal/components/zonal-view.tsx#L168) | Same data, inside the college's sheet with Call and Copy. |
| 3 | Medium | "Live snapshot for your zone leadership view." says nothing. | [`zonal-view.tsx:235`](../../../src/features/zonal/components/zonal-view.tsx#L235) | "South Zone, this month". |
| 4 | Low | "Zone Lists" as a heading. | [`zonal-view.tsx:473`](../../../src/features/zonal/components/zonal-view.tsx#L473) | Tabs remove the need for it. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | Medium | **Two KPI rows show the same numbers in different card styles** (ZONAL-01). The StatCard "Active This Month" (zonal-view.tsx:270-276) and the info card "Active Members" (zonal-view.tsx:329-334) both render `details.active_members`. "Total Karma" (zonal-view.tsx:308-311) is the only extra metric in the second row. "Zone" as a KPI (zonal-view.tsx:249-255) is a name, not a number. | Use one row of 4 `StatCard`s (no gradient): Rank, Total Members, Active This Month, Total Karma. Move "Zone: X · Lead: Y" into the page header's description line. | From the second audit |
| 6 | Medium | **Failed loads look like empty data** (ZONAL-02). No query reads `isError`/`error` (zonal-view.tsx:91-117). If a request fails, the KPIs show "-" and 0 (zonal-view.tsx:251-272), the charts show "No district data available yet." / "No student level data available." (zonal-view.tsx:404-406, 462-464), and the tables show "No data to display" (Table.tsx:305-309). There is no `ErrorBoundary`, `SectionErrorFallback` or `StateDisplay`. | Wrap each section in `ErrorBoundary FallbackComponent={SectionErrorFallback}`, or render `InlineErrorFallback` with `refetch` when `isError` is true. Keep the empty copy for real empty results only. | From the second audit |
| 7 | Medium | **The whole table becomes a spinner on every page, sort or search change** (ZONAL-03). `isLoading={isStudentDetailsLoading \|\| isStudentDetailsFetching}` (zonal-view.tsx:507, and :577 for colleges). The shared `Table` replaces the whole table and pagination with a `Loader` while `isLoading` is true (Table.tsx:138-142, 145). | Pass only `isLoading` for the first load. While fetching, keep the rows (`placeholderData: keepPreviousData` in the hooks) and show a thin progress bar or `aria-busy` on the table. | From the second audit |
| 8 | Medium | **Sort buttons are icon-only, unlabelled, and don't show the current sort** (ZONAL-04). The shared `THead` renders a ghost `Button` with only `<ArrowUpDown className="size-3"/>`, no `aria-label`, and no indication of the active direction (Thead.tsx:43-51). The page sorts by toggling `col` ↔ `-col` (zonal-view.tsx:198-220). | Make the whole header label the button, with `aria-label="Sort by {Label}"`. Set `aria-sort="ascending\|descending\|none"` on `<th>` and swap the icon (`ArrowUp`/`ArrowDown`/`ArrowUpDown`). Fixing it in `Thead.tsx` fixes every page that uses it. | From the second audit |
| 9 | Medium | **"Lead Number" column and the 5-column table on mobile** (ZONAL-07). The Colleges table has 5 fixed-width columns (`w-64`, `w-36`, `w-24`, `w-44` + auto; zonal-view.tsx:163-169), plus the shared table's Sl.No column. That adds up to about 900px of minimum width. The only mobile handling is `overflow-x-auto` with hidden scrollbars (Table.tsx:150, [DS-01](../shared/design-direction.md), [DS-14](../shared/tables.md)). Phone numbers are shown as plain text instead of `tel:` links. | Below `md`, render each college as a two-line row: "College (CODE) · Level n" on line 1 and "Lead name · <a href='tel:…'>number</a>" on line 2. On desktop, make the number a `tel:` link. | From the second audit |
| 10 | Low | **Heading levels skip h2, and the header is ad-hoc** (ZONAL-05). h1 (zonal-view.tsx:226) is followed by `h3` section headers (zonal-view.tsx:66). The h1 has a double space in its className and is `text-primary` (blue), unlike most pages. There is no `PageHeader` and no description line. | Use `<PageHeader title="Zonal Dashboard" description="{zone} · Lead: {zonal_lead}" />` and change `SectionHeader` to `h2`. | From the second audit |
| 11 | Low | **Decorative gradients and a mix of hand-rolled cards** (ZONAL-06). `StatCard... gradient` ×4 plus gradient bars (`seriesGradient`, zonal-view.tsx:396, 454) and inline `style` colour-mix icon chips (zonal-view.tsx:292-343). | Drop `gradient` and use solid `var(--chart-n)` bar fills. Delete the hand-rolled cards (see ZONAL-01). | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 12 | Low | **"Active Members" repeats "Active This Month" (wrong field likely)** (ZONAL-B1). Both read `details?.active_members` (zonal-view.tsx:272, 333). Either the second card is meant to show another field, or it is redundant (see ZONAL-01). | Two different metrics, for example active this month and active overall, or one card only. | Needs checking |
| 13 | Low | **The CSV filename differs from the one the toolbar advertises** (ZONAL-B2). The hook names it "Zonal Student Details.csv" (zonal.hooks.ts:96), and the same goes for colleges (zonal-view.tsx:565 vs zonal.hooks.ts:118). The `CSV` prop is dead when `onCsvDownload` is set. This is harmless but confusing to maintain. | The file is named "Zone Student Details.csv", as passed to `TableTop` (zonal-view.tsx:494). | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 4-column StatCard grid, 3-column info row, two 350px charts side by side (`lg:grid-cols-2`, zonal-view.tsx:354). Fine apart from duplication. |
| Tablet 768×1024 | `md:grid-cols-4` starts at 768px, so 4 KPI cards about 160px wide. Long zone names in the "Zone" StatCard may wrap or overflow. Charts stack (below `lg`). |
| Mobile 390×844 | The KPI grid is 1 column, so 7 stacked cards (about 900px) come before the first chart. The tables rely on hidden-scrollbar horizontal scroll (ZONAL-07, [DS-01](../shared/design-direction.md)). Chart X-axis district names at fixed 350px height may overlap; recharts doesn't rotate the ticks here (zonal-view.tsx:382). |

Recommended: 2-column KPI grid below `md` (`grid-cols-2 md:grid-cols-4`), a 4-card KPI row, mobile row layout for the tables, and `angle={-35}` / `interval={0}` or a horizontal bar chart for district names.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Charts have no text alternative or data table; bar values only appear on hover | zonal-view.tsx:374-402, 428-460 | Medium | Add a visually-hidden `<table>` or a "View as table" toggle; `role="img" aria-label` summary |
| Loading spinner swap isn't announced | Table.tsx:138-142 | Low | `aria-busy` on table region |
| Search input unlabelled (shared SearchBar), touch targets ([DS-09](../shared/forms.md)), hidden scrollbars ([DS-01](../shared/design-direction.md)) | TableTop | Medium | See DS refs |

## Modals and sheets

**Drawn above:** College of Engineering, Westshore.

## Table, modal, sheet or page?

Page with **tabs** (Overview, Students, Colleges). Both lists are paged **tables**; a college opens in a **sheet**.

## Data and images kept

Nothing is removed. Zone, zonal lead, rank, total karma, total members, active members, active this month, top districts, student level distribution, students (name, muid, karma, rank, level), colleges (college, campus code, level, campus lead, lead number), CSV export.

## Field check

0 of the 1 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Zonal Dashboard.

## Components

- **Reuse as they are:** `PageHeader`, `StatCard`, `Tabs`, `Table`, `SearchBar`, `Sheet`, `QueryErrorState`
- **New shared component:** `RowDetailsSheet` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
