# District dashboard

| | |
|---|---|
| **Route** | `/dashboard/district` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 7 medium, 2 low |

The same screen as Zonal, built twice.

**What makes this page its own:** Same tools as Zonal, one step closer: campuses compete, and students are ranked by name.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: District dashboard, laptop](../assets/existing/code_regions_district.webp)

**Phone**

![Existing: District dashboard, phone](../assets/existing/code_regions_district-phone.webp)

**Tab: colleges**

![Existing: District dashboard, tab: colleges](../assets/existing/code_regions_district.tab-colleges.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: District dashboard](../assets/proposed/regions_district.light.webp)

### Dark theme

![Proposed, dark: District dashboard](../assets/proposed/regions_district.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | No error state on either table. | [`district-dashboard.tsx`](../../../src/features/district/components/district-dashboard.tsx) | `QueryErrorState`. |
| 2 | Medium | Lead Number is shown in the open table. | [`district-dashboard.tsx:146`](../../../src/features/district/components/district-dashboard.tsx#L146) | Move into the sheet. |
| 3 | Medium | Near-copy of the zonal screen, so fixes must be made twice. | [`district-dashboard.tsx:134`](../../../src/features/district/components/district-dashboard.tsx#L134) | Share one screen with a level setting. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **Page has no h1 and no page header** (DIST-01). The root `div.space-y-8` begins directly with `SectionHeader` (an `h3`, district-dashboard.tsx:60, :187-191). No element says "District Dashboard", although the tab title does (page.tsx:5). | `<PageHeader title="District Dashboard" description="{district} · {zone} · Lead: {district_lead}" />`, and make section headers `h2`. | From the second audit |
| 5 | Medium | **KPI section repeats facts and puts names in number cards** (DIST-02). Row 1 has "District" (a name) as a KPI (district-dashboard.tsx:204-209). Row 2 has "Zone" (a name, :241-244), "District Lead" (a name) and "District Karma" (the only extra number). These are two different card designs for seven items. | Put the names (district, zone, lead) in the header description. Use one 4-tile row: Rank, Total Members, Active This Month, District Karma. | From the second audit |
| 6 | Medium | **Inherited: failed loads look empty, and the table becomes a spinner on refetch** (DIST-03). No `isError` handling (district-dashboard.tsx:78-104). `isLoading={… \|\| isFetching}` (district-dashboard.tsx:463, :533) swaps the whole table for a `Loader` on every page, sort or search change (Table.tsx:138-142). | As in ZONAL-02 and ZONAL-03: `SectionErrorFallback`/`InlineErrorFallback` with retry, and `keepPreviousData` plus `aria-busy`. | From the second audit |
| 7 | Medium | **Sorting differs from Zonal, and the sort buttons have no labels** (DIST-04). "Rank" and "Campus Lead" are sortable here (district-dashboard.tsx:137, :145) but not on Zonal (zonal-view.tsx:159, :167). The sort buttons are icon-only with no `aria-label` or `aria-sort` (Thead.tsx:43-51). | Define the columns once in the shared regional template (see Zonal §7) and fix `Thead` as in ZONAL-04. | From the second audit |
| 8 | Medium | **Inherited: 5-column college table on mobile, gradients** (DIST-06). Same college columns and widths as ZONAL-07 (district-dashboard.tsx:141-147). Sideways scrolling has no visible scrollbar ([DS-01](../shared/design-direction.md), [DS-14](../shared/tables.md)). Gradient StatCards and bars ([DS-13](../shared/design-direction.md)). | Mobile two-line rows and `tel:` links, as in ZONAL-07. | From the second audit |
| 9 | Low | **Rank shown without "#", and the icons are mismatched** (DIST-05). Rank renders as the raw `details?.rank` (district-dashboard.tsx:212), but Zonal shows `#rank`. "Zone" uses a bar-chart icon (:255), and Trophy appears twice (:213, :299). | Format as `#12`. Use MapPin for zone and Star or Zap for karma. Better, drop the icons from name tiles entirely (DIST-02). | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 10 | Low | **A failed CSV download can raise an unhandled rejection** (DIST-B1). `onCsvDownload={async => { await downloadStudentsCsv.mutateAsync(); }}` (district-dashboard.tsx:454-456, and the colleges equivalent at :525-527). `onError` shows the toast (use-district.ts:88-94), but `mutateAsync` still rejects. Whether `TableTop` catches it wasn't checked. If it doesn't, an uncaught promise error is logged. Zonal avoids this with its own try/catch hook (zonal.hooks.ts:92-106). | An error toast only. | Needs checking |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Same as Zonal: 4-column KPIs, 3-column info, 2 charts. |
| Tablet 768×1024 | 4 KPI tiles about 160px wide at `md`. A long district name in the first tile may wrap or clip. |
| Mobile 390×844 | 7 stacked tiles before the charts. Campus-code X-axis labels (district-dashboard.tsx:336) will crowd at a 350px height. Tables need sideways scrolling with no visible scrollbar. |

Recommended: same as Zonal §5.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Charts have no text alternative | district-dashboard.tsx:328-356 | Medium | Hidden data table / summary |
| Search input unlabelled, [DS-01](../shared/design-direction.md), [DS-09](../shared/forms.md) | TableTop | Medium | See DS refs |

## Table, modal, sheet or page?

Same as Zonal: **tabs** with paged **tables**, details in a **sheet**.

## Data and images kept

Nothing is removed. District, district lead, rank, district karma, members, active members, top campuses, student level distribution, students and colleges tables with the same columns as Zonal, CSV export.

## Field check

0 of the 1 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** District Dashboard.

## Components

- **Reuse as they are:** `PageHeader`, `StatCard`, `Tabs`, `Table`, `Sheet`, `QueryErrorState`
- **New shared component:** `RowDetailsSheet` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
