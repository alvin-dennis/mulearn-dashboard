# Circles in a group

| | |
|---|---|
| **Route** | `/dashboard/interest-groups/[id]/learning-circles` |
| **Score today** | 6/10 |
| **How it was checked** | browser: learner, then compared with the second audit you supplied |
| **Findings** | 4 medium, 3 low |

Clear page with a good empty state. It handles errors properly too.

**What makes this page its own:** Circles in one group, with your own status on every card and the group's icon at the top.

## Existing UI

**Page**

![Existing: Circles in a group, page](../assets/existing/student_interest-groups_069325d2-a5a4-47fe-a5cc-e16569a9ea08_learning-circles.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Circles in a group](../assets/proposed/community_interest-group-circles.light.webp)

### Dark theme

![Proposed, dark: Circles in a group](../assets/proposed/community_interest-group-circles.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No circles in this group yet | Start the first one and invite three friends. | Create Circle |
| No match | No circles match | Try another name or status. | Clear filters |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | The empty state offers no way to start the first circle. | Seen | Add Create Circle with this group preselected. |
| 2 | Medium | Filters look like four primary buttons. | [`ig-circle-list.tsx:38`](../../../src/features/learning-circle/components/ig-circle-list.tsx#L38) | Use `Tabs`. |
| 3 | Low | Extra blank space above the back link. | Seen | Standard page padding. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **Empty state offers no next step** (IG-LC-01). "No Learning Circles Yet — This interest group doesn't have any learning circles yet." with no action ([`ig-circle-list.tsx:157-180`](../../../src/features/learning-circle/components/ig-circle-list.tsx#L157)). | Actions "Start a circle in Civil" (opens `CreateCircleModal` with the IG preselected, only if the user has a college — otherwise explain) and "Browse all circles". | File changed since; recheck when you fix it |
| 5 | Medium | **Filter model differs from the main Learning Circles page** (IG-LC-02). Here: pills All / Not joined / Joined / Pending. On `/dashboard/learning-circle`: a dropdown with All Circles / My Circles and no pending filter. | Use the pill set on both pages (it is the more complete one) and share the component. | From the second audit |
| 6 | Low | **Redundant IG switcher and filters shown when the group has no circles** (IG-LC-03). A "Civil" dropdown under a heading that already says "Circles in Civil" and a back link "Back to Civil"; search and four pills render even with zero circles. | Hide search/pills when the unfiltered total is 0; move the IG switch into the heading ("Circles in [Civil ▾]") or drop it. | From the second audit |
| 7 | Low | **Page is hard to reach and requires sign-in while its parent is public** (IG-LC-04). Only linked via "See all" when a group has more circles than the preview; signed-out visitors following a shared link are redirected to login. | Always show "View all circles" in the IG detail block; for visitors, show a sign-in prompt on the IG page instead of a redirect. | File changed since; recheck when you fix it |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Fine. |
| Tablet 768×1024 | [DS-16](../shared/app-shell.md); controls fit. |
| Mobile 390×844 | Search and IG select stack; pills fit on one row; empty state fine. | desktop · tablet · mobile.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Outlined pills use brand blue text on white (3.53:1) | [DS-18](../shared/buttons-and-colour.md) | Medium | Darker blue token |
| Circle cards (when present) nest a Join button inside the card link | See LC-01 / LC-A1 | High | Fix in `CircleCard` |
| Search, IG select and pills are correctly labelled (`aria-label`, `aria-pressed`) | Source 96, 112, 132 | — | Keep; reuse on the main LC page |

## Table, modal, sheet or page?

**Cards**, same component as the main Learning Circles page, paged.

## Data and images kept

Nothing is removed. Back link, search, group selector, four status filters, circle cards.

## Field check

7 of the 9 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Interest Group Learning Circles; Learning Circles.

## Components

- **Reuse as they are:** `PageHeader`, `Tabs`, `Select`, `Card`, `StateDisplay`, `QueryErrorState`

[Back to the index](../README.md)
