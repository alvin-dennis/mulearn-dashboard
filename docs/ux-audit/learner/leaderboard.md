# Leaderboard

| | |
|---|---|
| **Route** | `/dashboard/leaderboard` |
| **Score today** | 4/10 |
| **How it was checked** | browser: learner, then compared with the second audit you supplied |
| **Findings** | 1 high, 4 medium, 5 low |

The motivating page opens on an empty board with one grey sentence.

**What makes this page its own:** A podium for the top three, and your own row stays in sight however far down you are.

## Existing UI

**Page**

![Existing: Leaderboard, page](../assets/existing/student_leaderboard.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Leaderboard](../assets/proposed/learner_leaderboard.light.webp)

### Dark theme

![Proposed, dark: Leaderboard](../assets/proposed/learner_leaderboard.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| New month | No karma earned this month yet | Be the first on the board. | Show overall |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Monthly is empty and nothing points to Overall, which may have data. | Seen | "No karma this month yet" with a Show overall button. |
| 2 | Medium | Two groups of heavy blue buttons compete, one left and one right. | Seen. Also in the second audit (LB-02) | Two `Tabs` groups on one line. Two `ToggleGroup`/segmented controls side by side above the search ("Learners \| Campuses" · "This month \| All time"), same on all breakpoints. |
| 3 | Medium | The person's own position is not shown. | Seen | Keep their row at the bottom of the table. |
| 4 | Low | The search field has no accessible name. | Measured | Add a label. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | Medium | **Empty leaderboard is a bare sentence** (LB-01). Students · Monthly and Students · Overall both render only "No leaderboard data available." centred in empty space (:140-148). | `StateDisplay` with icon, "No karma earned yet this month", and a CTA "Earn karma → μJourney / Tasks". Show the viewer's own rank row even when empty ("You: 0 karma"). | From the second audit |
| 6 | Low | **Naming: "Students" vs "Learners"; description ignores Campus view** (LB-03). Category label "Students" while the rest of the product says "Learners" (Search tab, list column). Description "Recognizing top learners in the μLearn community" stays on the Campus view. | "Learners" / "Campuses"; description per category. | From the second audit |
| 7 | Low | **Ties at 0 karma get distinct ranks** (LB-04). Campus · Overall lists MBCET #1 and St. Josephs #2, both with 0 karma. | Show equal ranks for ties ("=1") and hide entries with 0 karma or label them "Unranked". | From the second audit |
| 8 | Low | **Learner gamification shown identically to Company accounts** (LB-05). Company users get the same learner leaderboard (and the topbar "lvl1 0/20" progress bar). | For Company, hide the personal level badge; consider a "Top learners by IG" view. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 9 | Medium | **Empty-state messages are swapped** (LB-B1). Step 1 shows the generic "No leaderboard data available." The month-specific copy is only reachable *while searching*: `!search ? "No leaderboard data available." : category === "students" && timeframe === "monthly" ? "No karma yet this month." : "No results found."` (leaderboard-view.tsx:142-146). So a failed search on Students · Monthly says "No karma yet this month." | `search ? "No results found." : category === "students" && timeframe === "monthly" ? "No karma yet this month." : "No leaderboard data available."` | From the second audit |
| 10 | Low | **Campus leaderboard column says "Learner"** (LB-B2). "LEARNER" above college names — hard-coded at leaderboard-view.tsx:106-110. | `{category === "campus" ? "Campus" : "Learner"}`. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Toggles at opposite edges; 50vh empty area. |
| Tablet 768×1024 | No overflow (automated `wide` empty); same layout as desktop. |
| Mobile 390×844 | Category becomes a Select; timeframe buttons centred; fine. Podium layout not verifiable (no data). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Search input unlabeled | Automated `unlabeled: Search by name or MUID` ([DS-21](../shared/tables.md)) | Medium | `aria-label`. |
| List is a div grid with visual column headers, no table/list semantics | leaderboard-view.tsx:95-123 | Low | `<ol>` with rank as list number, or `<table>`. |
| 10px column headers | :102-113 ([DS-04](../shared/design-direction.md)) | Low | `text-xs`. |
| Category buttons (desktop) — verify `aria-pressed` like the timeframe toggle | category-selector.tsx | Low | Add if missing. |
| Selected toggle white-on-blue 3.88:1 | [DS-18](../shared/buttons-and-colour.md) | Low | Token fix. |

## Table, modal, sheet or page?

**Podium** for three, paged **table** for the rest: people compare rank and karma down a column. No dialogs.

## Data and images kept

Nothing is removed. Students or Campus, Monthly or Overall, search, ranked rows with name, muid and karma.

## Field check

9 of the 9 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `Tabs`, `Table`, `SearchBar`, `Avatar`, `StateDisplay`

[Back to the index](../README.md)
