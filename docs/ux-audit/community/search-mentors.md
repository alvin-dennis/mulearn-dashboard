# Find people: mentors

| | |
|---|---|
| **Route** | `/dashboard/search/mentors` |
| **Score today** | 4/10 |
| **How it was checked** | browser: learner, then compared with the second audit you supplied |
| **Findings** | 1 high, 6 medium, 3 low |

Same large cards. It never says what a mentor can help with or how to reach them.

**What makes this page its own:** Mentors show what they can help with first, and asking for a session is one click away.

## Existing UI

**Page**

![Existing: Find people: mentors, page](../assets/existing/student_search_mentors.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Find people: mentors](../assets/proposed/community_search-mentors.light.webp)

### Dark theme

![Proposed, dark: Find people: mentors](../assets/proposed/community_search-mentors.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No match | No mentors match | Try a group or skill. | Clear search |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | The interest group, the reason to pick a mentor, is a tiny chip over a giant letter. | Seen | Put it in its own column. |
| 2 | Medium | No next step from a mentor. | Seen | "Request session", opening the existing request form. |
| 3 | Medium | "0 Karma Pts" on every mentor makes them look inactive. | Seen | Keep karma, last and quiet. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **Gradient-monogram card wastes ~60% of each card on decoration** (SRCH-M-01). Every mentor without a photo gets a `aspect-square` card with a pastel gradient and a 72px, 20%-opacity first letter (UserSearchCard.tsx:47, 59-65). The same card is used for Learners — see the full critique in [Find people: learners](../community/search-learners.md) — and the same gradient palette is used for Campuses ([DS-13](../shared/design-direction.md)). | Same fix as Learners: a compact row/card (48px avatar or initials, name, headline, IG chips, karma, action). See §7. | From the second audit |
| 5 | Medium | **Cards show nothing mentor-specific and there is no way to "connect"** (SRCH-M-02). The mentor card is identical to the learner card: name, up to three IG chips, MUID, karma, and an arrow (UserSearchCard.tsx:73-125). There is no expertise/headline, organisation, availability, mentee count, or "Request mentorship"/"Message" action, although the page is titled "Find & Connect". | Mentor variant of the card: headline/expertise (from the mentor profile), organisation, IGs, "Available for office hours" badge if known, and a primary "View profile" plus secondary "Request mentorship" when that flow exists. Drop karma for mentors. | From the second audit |
| 6 | Medium | **Query is dropped when switching tab; tabs sit below the input** (SRCH-M-04). Each tab is a plain link to `/dashboard/search/<tab>` (MentorsSearchClient.tsx:12-16, SearchTabsClient.tsx:34), so `?q=` is not carried over. The tab row is rendered under the search input (:51-59), i.e. the scope selector comes after the query. | Build tab hrefs with the current `q` (`/dashboard/search/mentors?q=${q}`), move the tabs above the input (or render them as a segmented control attached to it), and set `aria-current="page"` on the active link. | From the second audit |
| 7 | Medium | **Tablet: chips wrap over the monogram and the layout depends on a fixed square** (SRCH-M-05). Header and footer are `absolute` inside an `aspect-square` card (UserSearchCard.tsx:47, 74, 83). At 768px (two columns, [DS-16](../shared/app-shell.md) sidebar still open) the "Internet Of Things (IOT) And Robotics" chip wraps to two lines and becomes a pill-shaped block that covers the monogram; a long two-line name plus three chips would collide with the title. | Use normal flow (flex column) with `min-h` instead of absolute positioning over a fixed aspect ratio; truncate chips with `max-w-full truncate`. | From the second audit |
| 8 | Low | **MUID is the most prominent line and is truncated** (SRCH-M-03). The detail bar shows the MUID in bold (`seedcampusmentor12@mulearn`) as the "prominent line" (UserSearchCard.tsx:36-38, 109-113). It is truncated to "seedcampusmentor1…" at desktop and "seedcampusme…" at tablet. | Show MUID as secondary `text-xs text-muted-foreground` under the name (or only on the profile) and give the space to the headline. | From the second audit |
| 9 | Low | **Naming: "Find & Connect" vs "Search" vs "Search Mentors"** (SRCH-M-06). Sidebar says "Search", h1 says "Find & Connect" (layout.tsx:21), the tab title says "Search Mentors \| μLearn" (page.tsx:6), and the description talks about "members across our global community" even on the Mentors tab. | h1 "Search" (matching the nav) with a tab-specific description, e.g. "Find mentors by name, skill or interest group." | From the second audit |
| 10 | Low | **No result count and no fallback for infinite scroll** (SRCH-M-07). Results load via an `IntersectionObserver` sentinel (`h-10` div, MentorsSearchClient.tsx:83-89). There is no "N mentors" count and no "Load more" button for keyboard/screen-reader users or when the observer misfires. | Show "Showing 24 of 132 mentors" above the grid and a visible "Load more" button under the sentinel. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 3 cards in a 4-column grid, large white area below. Fine but sparse. |
| Tablet 768×1024 | Two columns beside the 240px sidebar ([DS-16](../shared/app-shell.md)). Chip wraps into a block (SRCH-M-05); MUID truncated to ~12 chars. |
| Mobile 390×844 | Tabs become a 3-column grid (good). Each card is ~360px tall → 3 mentors = ~1,150px of scroll (page 1,458px). |

Recommendation: on mobile use a list row (~72px per mentor) instead of square cards.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Card link accessible name starts with the monogram and runs on: "S Seed Campus Mentor 12 Space seedcampusmentor12@mulearn 0 K…" | Browser focus trace on first card | Low | `aria-hidden` on the monogram span (UserSearchCard.tsx:62) and the arrow pill; give the link `aria-label={`${full_name}, view profile`}`. |
| Active tab not exposed | `aria-current` null (SearchTabsClient.tsx:34) | Low | `aria-current={isActive ? "page" : undefined}`. |
| Search input has only `aria-label="Search"` (same on all three tabs) | SearchInput.tsx:26 | Low | Pass a tab-specific label ("Search mentors"). |
| 11px chips | UserSearchCard.tsx:89 ([DS-04](../shared/design-direction.md)) | Low | `text-xs` minimum. |
| Focus ring is visible (2px black ring on the rounded card) — good. | `student-desktop-card-focus.png` | — | Keep. |

## Table, modal, sheet or page?

**Cards** with a photo: there are far fewer mentors and people choose a person, not a row.

## Data and images kept

Nothing is removed. Search, tabs, name, muid, karma, interest groups.

## Field check

6 of the 6 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `Tabs`, `Table`, `Avatar`, `Badge`, `Button`

[Back to the index](../README.md)
