# Find campuses

| | |
|---|---|
| **Route** | `/dashboard/search/campuses` |
| **Score today** | 5/10 |
| **How it was checked** | browser: learner, then compared with the second audit you supplied |
| **Findings** | 2 high, 6 medium, 3 low |

Six filters for two results, and the tabs jump down when you arrive.

**What makes this page its own:** Campuses are places: each card leads with where it is and how many people learn there.

## Existing UI

**Page**

![Existing: Find campuses, page](../assets/existing/student_search_campuses.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Find campuses](../assets/proposed/community_search-campuses.light.webp)

### Dark theme

![Proposed, dark: Find campuses](../assets/proposed/community_search-campuses.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No match | No campuses match these filters | Try another zone or affiliation. | Clear filters |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Filters push the tabs down, so they move as you switch between them. | Seen | Tabs first, then search and filters. |
| 2 | Medium | "Filter by…" and "Default" do not say what they control. | Seen | "Filters" and "Sort: Default". |
| 3 | Medium | On a phone the filters fill a whole screen before any result. | Seen at 390px | One Filters button. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **Tablet: campus title is overlapped by the location and members chips** (SRCH-C-01). The card is `aspect-8/5` with an absolutely positioned header (title) and footer (chips + bar) (CampusSearchCard.tsx:25, 39, 54). At 768px each card is ~232px wide → ~145px tall, which is less than title + chips + bar, so they stack on top of each other. | Put header and footer in normal flow (`flex flex-col justify-between min-h-[180px]`) instead of `absolute` over a fixed ratio; or switch to 1 column below `lg` while the sidebar is open ([DS-16](../shared/app-shell.md)). | From the second audit |
| 5 | Medium | **Six unlabeled controls; "Filter by…" is really a School/College switch that can't be reset** (SRCH-C-02). The select next to the search box shows the placeholder "Filter by…" but only offers "School" / "College" (:114-127) and has no "All" option, so once chosen it cannot be cleared without editing the URL. The sort select shows "Default" with no "Sort" label (:224-243). Country/State/Zone/Affiliation rely on their "All …" option text as a label. | Replace "Filter by…" with a segmented control `[All \| Colleges \| Schools]`; prefix sort with an icon + "Sort:" label (as Problem Statements does); add a "Clear filters" link when any filter is active. | From the second audit |
| 6 | Medium | **Decorative card with three copies of the first letter** (SRCH-C-04). Each card shows a 12rem watermark letter (:28), a second letter tile in the footer (:70) and the campus code next to it — plus pastel gradient from `pickCardGradient` ([DS-13](../shared/design-direction.md)), a hover lift and a large shadow. Rank badge only appears when `campus.rank` exists. | Compact card: campus name (2 lines max), district · zone, members, karma, rank; drop the watermark and letter tile. Same direction as [Find people: learners](../community/search-learners.md). | From the second audit |
| 7 | Medium | **School results are dead-end cards** (SRCH-C-05). When `searchType === "school"`, the card is wrapped in a plain `<div>` with focus classes but no link, and the "View Campus" pill is hidden (:78-83, 89-95). | Either link schools to their page or render a visibly static card (no hover lift/`cursor`), with text "School pages are coming soon". | From the second audit |
| 8 | Medium | **Mobile: six stacked filters push results below the fold** (SRCH-C-06). On mobile every select is `w-full` and stacks (:106, 131), so search + 6 selects + tabs take ~590px before the first card. | On `<sm`, show search + a "Filters (n)" button that opens a `Sheet` with the selects. | From the second audit |
| 9 | Low | **Location filters are independent and over-specified for the data** (SRCH-C-03). Country, State, Zone and Affiliation load four separate dropdown lists (`useCountriesDropdown`, `useStatesDropdown`, `useZoneDropdown`, `useAffiliations`, :97-100); State is not narrowed by Country, Zone not by State. | Hide Country while there is one country; cascade State → Zone; collapse location + affiliation into one "Filters" popover on narrow widths. | From the second audit |
| 10 | Low | **Empty state doesn't mention filters** (SRCH-C-07). With a filter active, the generic `StateDisplay variant="no-results"` says "Nothing here. Yet. Curiosity doesn't always find answers on the first try…" (:264). | "No schools match these filters" + `[Clear filters]` button. | From the second audit |
| 11 | Low | **Long locations truncated at 160px; same tab-order/query issues as Mentors** (SRCH-C-08). Location chip is `max-w-[160px] truncate` (:59) → "Thiruvananthapuram, South …". Tabs drop `q` and filters on switch and lack `aria-current` (see SRCH-M-04). | Show district and zone on separate lines or drop the cap; apply the SRCH-M-04 fix. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Two cards in a 3-column grid; toolbar fits on two rows. |
| Tablet 768×1024 | Filters wrap to 3+2; **cards overlap their own text** (SRCH-C-01). |
| Mobile 390×844 | All controls stack (SRCH-C-06); cards are readable at full width. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Selects have no accessible label beyond their current value ("Filter by…", "Default", "All States") | CampusesSearchClient.tsx:120, 145, 233 | Medium | `aria-label` on each `SelectTrigger` ("Campus type", "Country", …, "Sort by"). |
| School cards: focus-ring classes on a non-focusable div | CampusSearchCard.tsx:91 | Low | Remove or make it a real link. |
| Watermark letter and letter tile are read as text ("S SJC") | :28, :70 | Low | `aria-hidden="true"`. |
| Hover lift `group-hover:-translate-y-1.5` has `motion-reduce` override — good | :25 | — | Keep. |

## Modals and sheets

**Drawn above:** Filters.

## Table, modal, sheet or page?

**Cards**, paged. Filters go in a **popover** so the search stays on one line.

## Data and images kept

Nothing is removed. Search, Filter by, country, state, zone, affiliation, sort; per campus: name, place, zone, members, code.

## Field check

18 of the 18 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `Tabs`, `Card`, `Popover`, `Select`, `Badge`

[Back to the index](../README.md)
