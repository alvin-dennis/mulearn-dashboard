# College levels

| | |
|---|---|
| **Route** | `/dashboard/management/college-levels` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 2 high, 6 medium, 1 low |

Ten numeric columns with gains far from their totals.

**What makes this page its own:** Growth sits beside every total, so a climbing small campus stands out from a sleeping big one.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: College levels, laptop](../assets/existing/code_management_college-levels.webp)

**Phone**

![Existing: College levels, phone](../assets/existing/code_management_college-levels-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: College levels](../assets/proposed/management_college-levels.light.webp)

### Dark theme

![Proposed, dark: College levels](../assets/proposed/management_college-levels.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No match | No colleges match | Search by name or code. | Clear search |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | No error state. | [`CollegeLevelsPage.tsx:30`](../../../src/features/college-levels/components/CollegeLevelsPage.tsx#L30) | `QueryErrorState`. |
| 2 | Medium | Each total and its gain are separate columns. | [`CollegeLevelsPage.tsx:42`](../../../src/features/college-levels/components/CollegeLevelsPage.tsx#L42) | One cell: "412, +12". |
| 3 | Medium | The title reads "Community: College Levels". | [`CollegeLevelsPage.tsx:89`](../../../src/features/college-levels/components/CollegeLevelsPage.tsx#L89). Also in the second audit (MGT-CLVL-02) | "College levels". |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **Labelled "Manage", but the page is read-only** (MGT-CLVL-01). The hub card and metadata say "Manage educational levels and institutions." ([`management-sections.ts:278`](../../../src/lib/management-sections.ts#L278), [`page.tsx:8`](../../../src/app/%28dashboard%29/dashboard/management/college-levels/page.tsx#L8)). The page has no create, edit or level-override action ([`CollegeLevelsPage.tsx:111-140`](../../../src/features/college-levels/components/CollegeLevelsPage.tsx#L111), no `id` or action column). | Rename the card to "College levels report" with the description "Member, LC and karma growth per college, by level". Move it to the Organization Hub next to the other college data (see MGT-COMM-03). | File changed since; recheck when you fix it |
| 5 | Medium | **10-column table with no mobile pattern** (MGT-CLVL-03). Sl.no + 9 data columns, all always visible ([`CollegeLevelsPage.tsx:29-43`](../../../src/features/college-levels/components/CollegeLevelsPage.tsx#L29)). There are no `hidden lg:table-cell` classes and no card layout. | Merge each value with its gain into one cell ("1,240 ▲ 36"), which reduces the table to College, Level, Members, LCs, Karma, Alumni. Below `md`, render a card per college: name + level chip, then a 2×2 stat grid. | The cited code is unchanged |
| 6 | Medium | **No level filter or explanation of levels** (MGT-CLVL-05). The only control is "Search college…" ([`CollegeLevelsPage.tsx:94-109`](../../../src/features/college-levels/components/CollegeLevelsPage.tsx#L94)). Level is a raw value and the page never says what each level requires. | Add a level `Select` (All / 1 / 2 / 3 / 4) next to the search, and an info `Tooltip` on the Level header that lists the criteria for each level. | The cited code is unchanged |
| 7 | Medium | **API errors look like "No data"** (MGT-CLVL-06). Only `data` and `isLoading` are used ([`CollegeLevelsPage.tsx:18-23`](../../../src/features/college-levels/components/CollegeLevelsPage.tsx#L18)). Errors fall through to "No data to display" ([`Table.tsx:303-307`](../../../src/components/dashboard/table/Table.tsx#L303)). | Use `QueryErrorState` with retry when `isError`. | The cited code is unchanged |
| 8 | Low | **Gains shown as plain strings with no direction cue** (MGT-CLVL-04). Karma gain is built as the string `"120 (15%)"` ([`CollegeLevelsPage.tsx:67-71`](../../../src/features/college-levels/components/CollegeLevelsPage.tsx#L67)). Values have no sign, no ▲/▼ and no thousands separators. | Render `+120 (+15%)` with `tabular-nums`, an arrow icon and `text-success`/`text-destructive` plus the sign, so the meaning doesn't rely on colour alone. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 9 | High | **Member Gain, LC Gain, Total Karma and Karma Gain columns always show "-"** (MGT-CLVL-B1). The column keys are `no_of_members_increased`, `no_of_lc_increased`, `total_karma_gained` and `total_karma_increased` ([`CollegeLevelsPage.tsx:33-41`](../../../src/features/college-levels/components/CollegeLevelsPage.tsx#L33)). The row objects are built with `member_gain`, `lc_gain`, `total_karma` and `karma_gain` ([`CollegeLevelsPage.tsx:58-73`](../../../src/features/college-levels/components/CollegeLevelsPage.tsx#L58)). `Table` reads `rowData[column.column]` and renders `"-"` for `undefined` ([`Table.tsx:50-53`](../../../src/components/dashboard/table/Table.tsx#L50), [`Table.tsx`](../../../src/components/dashboard/table/Table.tsx)). Sorting those columns sends the API keys, which may or may not be valid sort fields. | Make the row keys match the column keys, or the other way round, e.g. `{ column: "member_gain", … }`, and confirm the sort fields the backend accepts. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 10 columns fit only just alongside the sidebar. The headers wrap ("Number of Alumni"). |
| Tablet 768×1024 | Horizontal scroll with a hidden scrollbar ([DS-01](../shared/design-direction.md)) and only the custom indicator bar. |
| Mobile 390×844 | About 2 columns visible. Reading a row means scrolling sideways. The toolbar stacks fine. |

Recommended: see MGT-CLVL-03 (merge value + gain cells; card layout below `md`).

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Sort buttons have no accessible name or state | [`Thead.tsx:44-52`](../../../src/components/dashboard/table/Thead.tsx#L44) | Medium | `aria-label`, `aria-sort` |
| Search placeholder-only | [`SearchBar.tsx:76-86`](../../../src/components/dashboard/table/SearchBar.tsx#L76) | Medium | `aria-label` |

## Table, modal, sheet or page?

Paged **table** with each total and its gain stacked in one cell. No dialog: this page only reads.

## Data and images kept

Nothing is removed. College, Level, No of Members, Member Gain, Number of LCs, LC Gain, Total Karma, Karma Gain, Number of Alumni. Read-only, as today.

## Field check

10 of the 10 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `Table`, `SearchBar`, `Badge`, `Dialog`, `QueryErrorState`

[Back to the index](../README.md)
