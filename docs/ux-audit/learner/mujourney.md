# µJourney

| | |
|---|---|
| **Route** | `/dashboard/mujourney` |
| **Score today** | 4/10 |
| **How it was checked** | browser: learner, all three tabs, then compared with the second audit you supplied |
| **Findings** | 4 high, 8 medium, 2 low |

The core learning path reads as an endless wall of identical "pending" cards. This page decides whether learners earn karma, so it has the biggest gain from a redesign.

**Keep:** The three tabs, the search across title, hashtag, group and level, and the clear-search state.

**What makes this page its own:** The seven level badges stand on one path, so "where am I?" is answered before a single word is read.

## Existing UI

**Page**

![Existing: µJourney, page](../assets/existing/student_mujourney.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: µJourney](../assets/proposed/learner_mujourney.light.webp)

### Dark theme

![Proposed, dark: µJourney](../assets/proposed/learner_mujourney.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No match | No tasks match these filters | Try another level or clear the filters. | Clear filters |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Every untouched task carries an orange "pending" badge, as if something were late. | [`TaskCard.tsx`](../../../src/features/mujourney/components/TaskCard.tsx); seen | "Not started", "In review", "Done", in neutral, amber and green. |
| 2 | High | Rows are cut off sideways; the rest is behind small arrow buttons. | [`TaskList.tsx:77`](../../../src/features/mujourney/components/TaskList.tsx#L77) | Vertical list, five tasks per level, then "Show all 50". |
| 3 | High | The hashtag is shown without saying it must be posted in Discord. | [`TaskCard.tsx:116`](../../../src/features/mujourney/components/TaskCard.tsx#L116) | "Post in Discord with #tag" and a copy button in the sheet. |
| 4 | Medium | Levels 2–7 look as open as level 1. | Seen | Collapse later levels and show the karma each one needs. |
| 5 | Medium | The black pill tabs exist only here. | [`JourneyTabs.tsx`](../../../src/features/mujourney/components/JourneyTabs.tsx) | Use `Tabs`. |
| 6 | Low | "View" is repeated on every card. | Seen. Also in the second audit (MUJ-05) | Make the title the link and keep one button. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 7 | High | **Fixed "Complete your setup" bar covers task cards and empty states** (MUJ-01). Non-dismissible fixed bar ([`connect-banner.tsx:24-47`](../../../src/components/dashboard/connect-banner.tsx#L24)); shown on `/dashboard/mujourney` to anyone without Discord, including signed-out visitors (see MUJ-B1). | Inline dismissible alert above the tabs; hide for signed-out visitors and companies. | The cited code is unchanged |
| 8 | Medium | **Every unfinished task is labelled "pending"** (MUJ-02). `getTaskStatus` returns `"pending"` for anything not completed ([`TaskList.tsx:49-53`](../../../src/features/mujourney/components/TaskList.tsx#L49)); the badge prints the raw lowercase value ([`TaskCard.tsx:66-73`](../../../src/features/mujourney/components/TaskCard.tsx#L66)). The filter calls the same state "Incomplete". | Show no badge for not-started tasks; use "Completed ✓" (success) and, if the API supports it, "In review". Match the filter wording ("Not started / Completed"). | The cited code is unchanged |
| 9 | Medium | **Per-level carousels hide most tasks; arrows are hover-only and overlap the card** (MUJ-03). Each level is a horizontal scroller with hidden scrollbar ([`TaskList.tsx:94-98`](../../../src/features/mujourney/components/TaskList.tsx#L94), [DS-01](../shared/design-direction.md)). Arrow buttons are `opacity-0 group-hover:opacity-100` (73-90), so touch users never see them, and when shown the left arrow sits on top of the first card's text. | Replace carousels with a vertical, collapsible list per level (see §7) or a wrapping grid; if a carousel stays, keep arrows visible, inset them outside the cards, and add "1–3 of 12". | The cited code is unchanged |
| 10 | Medium | **Oversized cards and spacing: 4.9k px for a task list, no level progress** (MUJ-04). Fixed `h-[380px]` cards (`w-[85vw]` on mobile, [`TaskList.tsx:111`](../../../src/features/mujourney/components/TaskList.tsx#L111)), ~100px gaps under each level heading. No "x / y done" or karma total per level, although the Profile's "Mu Voyage" tab has exactly that ("0/1230 Karma"). | Compact rows (~64px): title, karma, IG, hashtag copy button, status icon; level header with progress bar "0 / 1,230 karma · 0 of 12 tasks". | The cited code is unchanged |
| 11 | Medium | **"Filter by:" is a native select whose label isn't associated, and it filters by status only** (MUJ-06). `<span>Filter by:</span>` next to an unlabelled `<select>` ([`MuJourneyDashboard.tsx:86-99`](../../../src/features/mujourney/components/MuJourneyDashboard.tsx#L86)); the search input is placeholder-only. | Radix `Select` with `aria-label="Filter tasks by status"`; label the search ("Search tasks"); consider karma/IG filters. | The cited code is unchanged |
| 12 | Medium | **Signed-out visitors get a personal-progress page with no sign-up prompt** (MUJ-07). Anonymous view is identical to the learner's: "Your Learning Path", every task "pending", "View" panels with "Submit Proof of Work", sidebar shows "Profile", plus the Connect-Discord bar. | For visitors: header "Explore the µJourney" + "Sign up to track your progress" CTA, hide statuses and the submit button (show "Sign in to submit"). | From the second audit |
| 13 | Low | **Task panel repeats the title as description; "General Task" vs "General Tasks"** (MUJ-08). Panel shows "Appraisal Task2" twice (title + description), IG "General Task" while cards say "General Tasks"; karma is missing from the panel. | Hide description when equal to title; add karma, level and "how to submit" steps; consistent IG fallback label. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 14 | Medium | **Connect-Discord bar shown to signed-out visitors** (MUJ-B1). "Complete your setup · Connect Discord" shows, because `user.data` is undefined → `exist_in_guild !== true` ([`connect-banner.tsx:28-35`](../../../src/components/dashboard/connect-banner.tsx#L28)). The link leads to a signed-in page. | No account-linking prompt for visitors. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 3.2 cards per row, hover arrows overlap card text (MUJ-03); setup bar over row 1. |
| Tablet 768×1024 | [DS-16](../shared/app-shell.md) sidebar; ~1.4 cards per row; no arrows on touch. |
| Mobile 390×844 | Tabs fit; "Filter by" wraps to its own row; one 85vw card per level with no scroll affordance; 4,993px tall; setup bar covers content. | desktop · tablet · mobile · anon mobile.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Filter select and search have no accessible name | Automated `unlabeled` (all roles) | High | `aria-label`s (MUJ-06) |
| Tabs are buttons without `role=tab`/`aria-selected` | [`JourneyTabs.tsx:38-56`](../../../src/features/mujourney/components/JourneyTabs.tsx#L38) | Medium | Shadcn `Tabs` |
| Nested interactive: `role="button"` card containing a `<button>` | [`TaskCard.tsx:39-61,`](../../../src/features/mujourney/components/TaskCard.tsx#L39) | Medium | One control per card |
| Carousel arrows invisible until hover/focus; no touch equivalent | [`TaskList.tsx:73-90`](../../../src/features/mujourney/components/TaskList.tsx#L73) | Medium | Always visible or vertical list |
| "pending" orange text on tint | Screenshot | Low | [DS-05](../shared/buttons-and-colour.md) |
| Smooth scrolling ignores reduced motion | `behavior: "smooth"` (61-64) | Low | [DS-02](../shared/design-direction.md) |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Task details | Slide-in panel with group, type, event and hashtag | Use `Sheet`; add the three submit steps and Copy hashtag |

**Drawn above:** Map a user flow for a bus app; Full task fields.

## Table, modal, sheet or page?

The level **map** picks a level; its tasks are a paged **table** you can scan. Task details open in a **sheet**, as today.

## Data and images kept

Nothing is removed. Three tabs, filter, search, level groups, and on each task: status, title, interest group, karma, hashtag, View.

## Field check

0 of the 1 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** MuJourney.

## Components

- **Reuse as they are:** `Tabs`, `Card`, `Badge`, `Select`, `Input`, `Sheet`, `Button`, `StateDisplay`

[Back to the index](../README.md)
