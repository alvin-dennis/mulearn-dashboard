# Data tables

| | |
|---|---|
| **Applies to** | every admin list, plus mentor and company lists |
| **Score today** | 4/10 |
| **How it was checked** | browser: mentees and IG requests; code for the rest |
| **Findings** | 1 critical, 3 high, 6 medium, 1 low |

59 files import one table, so fixing it once improves most of the admin area.

**What makes this page its own:** Built for 74,377 rows: six columns on a laptop, one card per row on a phone, the rest one click away in a sheet.

## Existing UI

**Empty table**

![Existing: Data tables, empty table](../assets/existing/mentor_mentor_mentees.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Data tables](../assets/proposed/shared_tables.light.webp)

### Dark theme

![Proposed, dark: Data tables](../assets/proposed/shared_tables.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Critical | A failed request looks like an empty list. 52 of the 59 files have no visible error handling, and the table itself prints "No data to display". | [`Table.tsx:307`](../../../src/components/dashboard/table/Table.tsx#L307); confirmed live on Mentees, where a refused request showed "0 mentees" | Give the table an `error` prop that shows a message and Retry. |
| 2 | High | Rows that open details are clickable only by mouse. | [`Table.tsx:170`](../../../src/components/dashboard/table/Table.tsx#L170) | Make the first cell a real link or button. |
| 3 | High | Loading replaces the table with a full-height animated logo, so the page jumps. | [`Table.tsx:139`](../../../src/components/dashboard/table/Table.tsx#L139) | Skeleton rows at the same height. |
| 4 | Medium | On a phone, columns run off the side and a second fake scrollbar appears. | Seen on IG requests at 390px | Stack each row as a card under 640px. |
| 5 | Medium | Two empty messages at once: "No data to display" and "No mentees yet". | Seen | One message per state. |
| 6 | Medium | "Rows per page" sits next to search, above the data. | Seen | Move it to the footer beside the page controls. |
| 7 | Low | "SL.NO" uses space without helping anyone find a row. | Seen | Keep the row number as a narrow, quiet "#" column. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 8 | High | **Data tables have no mobile pattern and inconsistent toolbars** (DS-14). Horizontal scroll with hidden scrollbars ([DS-01](../shared/design-direction.md)); up to 19 columns (`management/tasks/list`); toolbar order varies (search left or right, filters above or beside); row actions are icon-only with the same label on every row (`Table.tsx:221-275`). | Under 768px, render each row as a two-line card (primary cell + status on line 1, two meta cells on line 2, actions in a `⋯` menu labelled "Actions for {row}"). Fixed toolbar order: search → filters → spacer → primary action. | Applies to many pages |
| 9 | Medium | **Shared table controls lack names and state** (DS-21). `Thead.tsx:43-51` (icon-only sort buttons, no `aria-label`, no `aria-sort`, no direction icon); `SearchBar.tsx:76-86` (placeholder-only input, owns its state so parents can't clear it); `TableTop.tsx:109-117` (Rows-per-page label not linked); `Table.tsx:305-311` (pagination hidden when the current page is empty, stranding users); legacy `Modal.tsx:46-56` (no pending state, no try/catch, generic "Delete?" copy) | Sort buttons `aria-label="Sort by {column}"` with `aria-sort` on `th`; controlled `SearchBar`; always render pagination when `total > 0`; replace `Modal` with `ConfirmDialog`, which names the item and disables while pending. | Applies to many pages |
| 10 | Medium | **Fixed-ratio cards and mismatched breakpoints break at tablet width** (DS-31). Content is absolutely positioned inside fixed aspect ratios, so chips overlap the campus title, project footers are cut off and the event title overlaps the back button. The "mobile" fixed CTA bar switches at `lg` while the sidebar appears at `md`, so at 768px it renders under the open sidebar. Fixed card heights also make mobile pages very long (IG list 5,838px, IG detail 5,225px, μJourney 4,993px at 390px wide). | Cards size to content (`min-h` instead of `aspect-*`); one breakpoint contract (`md` = sidebar visible = desktop chrome); compact list rows on mobile. | Applies to many pages |
| 11 | Medium | **Breakpoints hide features instead of reflowing them** (DS-38). The mobile navigation drawer opens as a Radix dialog with a close button and focus trap. The Notifications bell has an accessible name ("Notifications"); the avatar button is labelled "Account menu". Unauthorized redirects explain themselves with a toast. Dark mode is broadly supported. Issue seen: the logo's "a GTech Initiative" tagline nearly disappears on the dark top bar. The 404 page has a friendly message and a way home, but its title is an `h2` with no `h1` ([DS-03](../shared/design-direction.md)). | Every feature reachable at every width. Side columns stack under the main content below `lg`; tab lists wrap or become a select on mobile. | Applies to many pages |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Built-in delete dialog | "Are you sure you want to delete this…?" without naming the item | Name it and state the effect, see modals |

## Data and images kept

Nothing is removed. All columns of every table stay. Related ones share a cell, such as name with email, or created by with created on.

## Components

- **Reuse as they are:** `Table`, `Thead`, `TableTop`, `SearchBar`, `Pagination`, `QueryErrorState`, `Skeleton`, `Sheet`
- **New shared component:** `RowDetailsSheet`, plus optional `error` and `onRetry` props on `Table` (see the [component guide](component-guide.md))

[Back to the index](../README.md)
