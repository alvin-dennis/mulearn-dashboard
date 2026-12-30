# Find people: learners

| | |
|---|---|
| **Route** | `/dashboard/search/students`, `/dashboard/search` |
| **Score today** | 4/10 |
| **How it was checked** | browser: learner, then compared with the second audit you supplied |
| **Findings** | 3 high, 5 medium, 5 low |

Very large pastel squares hold a name, an ID and a karma count. Comparing people means scrolling over 11,000px on a phone.

**What makes this page its own:** A people directory that works at 74,377 rows: name, craft and karma line up, with groups as chips.

## Existing UI

**Page**

![Existing: Find people: learners, page](../assets/existing/student_search_students.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Find people: learners](../assets/proposed/community_search-learners.light.webp)

### Dark theme

![Proposed, dark: Find people: learners](../assets/proposed/community_search-learners.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No match | We couldn't find anyone | Check the spelling, or search by muid. | Clear search |
| Too short | Type at least 3 characters | Names, skills and roles all work. | none |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Cards about 270px tall show one line of facts each. | Seen; 11,728px at 390px | Table rows about 56px tall. |
| 2 | High | Private profiles look the same as public ones and lead to a dead end. | Seen | Mark them "Private". |
| 3 | Medium | muids are cut ("seedcampusmentor4…"), which removes the part that tells people apart. | Seen | Show in full. |
| 4 | Medium | The placeholder promises search by skill or role. | Seen | Say what the search really matches. |
| 5 | Low | "0 Karma Pts" in monospace. | Seen | "0 karma". |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 6 | High | **Huge gradient cards carry almost no information (major redesign)** (SRCH-S-01). Each card spends about 70% of its area on a gradient and a single faded letter. On mobile a user sees about 2 people per screen and fewer than 7 in 2,600px of scrolling. Cards for people without interests look identical except for the name. | Replace the cards with compact people rows or cards (64–88px): avatar (real photo or initials, 40px), name, μID, college · level, top 3 skills, karma, and a "View profile" affordance. See §7. | From the second audit |
| 7 | Medium | **No filters, sort or result count** (SRCH-S-02). Apart from free-text search, nothing narrows the list. The Campuses tab has six filter selects (country, state, zone, affiliation, sort), so the tabs aren't consistent with each other. | Add a filter bar (Interest group, Skill, College, Level, Sort by Karma/Recently active), show "1,240 learners" above results, and keep filters in the URL. | From the second audit |
| 8 | Low | **Interest chips overlap the monogram, and text sits on busy gradients** (SRCH-S-03). On cards with interests ("Asha Nair"), the chips are drawn over the big letter, so "A" shows through them. | Goes away with the SRCH-S-01 redesign. In the meantime, hide the monogram when chips are present. | From the second audit |
| 9 | Low | **The tabs look like buttons, not navigation** (SRCH-S-04). Learners/Mentors/Campuses are links styled as filled pills (`SearchTabsClient.tsx`) with no `aria-current`. The active one is brand blue ([DS-18](../shared/buttons-and-colour.md) contrast). | Use underline tabs (`Tabs` variant "line") above the search input, with `aria-current="page"`. The search box then belongs to the active tab. | From the second audit |
| 10 | Low | **The page header is generic and takes vertical space** (SRCH-S-05). "Find & Connect" plus a 2-line marketing description ("…across our global community to share knowledge and grow together") and a 40px gap (`mb-10`) push results below the fold on tablet. | Title "Search" with a one-line description, or none. Reduce the gap to 24px. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 11 | Medium | **Signed-out visitors see "Settings" and a red "Logout" button** (SRCH-S-B1). The sidebar still renders "Settings" and a red "Logout" button. The top bar correctly shows Log in / Sign up. See the shared sidebar issue [DS-10](../shared/app-shell.md). | The shell shows only public navigation plus "Log in / Sign up". | From the second audit |
| 12 | Medium | **React error #310 for signed-out visitors** (SRCH-S-B2). "Rendered more hooks than during the previous render": a component in the signed-out path changes its hook order after auth state resolves. The page still rendered. Reproduce with `next dev` to get the component name. Candidates: the top bar and sidebar branches that return early on `!data`. | No runtime errors. | From the second audit |
| 13 | Low | **Mobile top bar: "Log in" and "Sign up" wrap onto two lines** (SRCH-S-B3). The buttons wrap ("Log / in", "Sign / up") because the logo, theme toggle and both buttons don't fit. Add `whitespace-nowrap` and drop "Log in" to a text link, or hide the theme toggle under 400px. (same shell). | Not specified in the second audit | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 4-column grid, about 8 people visible per screen. No overflow. |
| Tablet 768×1024 | The sidebar takes 240px ([DS-16](../shared/app-shell.md)): 2 columns of tall cards. |
| Mobile 390×844 | 1 card per screen, about 375px each (SRCH-S-01). The tab pills fit. The signed-out top bar wraps (SRCH-S-B3). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| The whole card is one link, so its accessible name is every text node concatenated (name, letter, μID, karma) | `UserSearchCard.tsx:43` | Medium | Put `aria-label="View {name}'s profile"` on the link, or mark the monogram `aria-hidden` |
| The search input has only a placeholder | Visual and source | Medium | Add `aria-label="Search learners"` ([DS-15](../shared/forms.md)) |
| 11px chips and 12px monospace karma | Source | Low | [DS-04](../shared/design-direction.md) |
| The active tab is white on #2e85fe (3.88:1) | Probe | Medium | [DS-18](../shared/buttons-and-colour.md) |
| Infinite scroll gives screen readers no announcement when more results load | Source (`useInfiniteScroll`) | Low | Add an `aria-live="polite"` "Loaded 24 more learners", or a "Load more" button |

## Table, modal, sheet or page?

**Table**: people are compared by name, group and karma. On a phone each row becomes a card, which `Table` needs anyway.

## Data and images kept

Nothing is removed. Search, three tabs, and per person: name, muid, karma, interest groups, profile link.

## Field check

6 of the 6 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `PageHeader`, `Tabs`, `SearchInput`, `Table`, `Avatar`, `Badge`, `Pagination`

[Back to the index](../README.md)
