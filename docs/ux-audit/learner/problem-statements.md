# Problem statements

| | |
|---|---|
| **Route** | `/dashboard/problem-statements` |
| **Score today** | 8/10 |
| **How it was checked** | browser: learner, nine dialogs, then compared with the second audit you supplied |
| **Findings** | 5 medium, 6 low |

The best page in the product. Use it as the model for the others.

**Keep:** Plain subtitle, clear status, few filters, grid or list choice and readable cards.

**What makes this page its own:** Open briefs come first with the company's logo and a deadline stub. Closed ones move to their own tab.

## Existing UI

**Page**

![Existing: Problem statements, page](../assets/existing/student_problem-statements.webp)

**Dialog**

![Existing: Problem statements, dialog](../assets/existing/student_problem-statements.modal1.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Problem statements](../assets/proposed/learner_problem-statements.light.webp)

### Dark theme

![Proposed, dark: Problem statements](../assets/proposed/learner_problem-statements.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Participating is empty | You haven't started one yet | Open a brief and choose I'm Trying It. | Browse problem statements |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | Closed statements sit between open ones. | Seen | Open first, then a "Closed" heading. |
| 2 | Medium | Long unbroken words spill out of cards. | Seen on test entries. Also in the second audit (PS-02) | `break-words` on the title and summary. |
| 3 | Low | "Open" text is 2.51:1. | Measured | A darker green in `Badge`. |
| 4 | Low | The search field has no name. | Measured | Add a label. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | Medium | **Closed statements dominate the default view** (PS-01). Default is "Any status" + "Newest first"; 10 of 13 statements are Closed, so 9 of the 12 cards on page 1 are things you can no longer join. | Default the status filter to "Open" (keep "Any status" one click away), or sort open-first; visually mute closed cards (`opacity-70`, "Closed" moved to footer). | From the second audit |
| 6 | Medium | **Company accounts see learner participation UI** (PS-03). The "Participating" tab renders for any authenticated user (problem-statements-client.tsx:208), and the preview/detail show "I'm Trying It" / "Submit Solution" regardless of role. | For Company, replace "Participating" with "My statements" (link to manage view) and hide solver CTAs. | From the second audit |
| 7 | Low | **Preview modal: skeleton flash, CTA order, weak "View Full Page"** (PS-04). The modal opens with header data then shows a skeleton while the description loads. Footer order is "Submit Solution" (outline) then "I'm Trying It" (primary), and "View Full Page" is plain unstyled text on the left. | Prefetch detail on card hover/focus; render "View full page →" as `Button variant="link"`; order "I'm trying it" (primary) before "Submit solution". | From the second audit |
| 8 | Low | **Tab, filters and page are not in the URL** (PS-05). `tab`, `category`, `browseStatus`, `sortBy`, `viewMode`, page are `useState` (problem-statements-client.tsx:50-57); the preview modal is not URL-addressable. | Sync to query params as Projects and Search do. | From the second audit |
| 9 | Low | **"Open" chip and Closed/"Deadline passed" double signal** (PS-06). Green "Open" text on a light green tint is low-contrast ([DS-05](../shared/buttons-and-colour.md)); closed cards say "Closed" top-right and "Deadline passed" bottom-right. | Darker success text token; for closed cards show only the footer text. | From the second audit |
| 10 | Low | **Board/table toggle on mobile** (PS-07). The view toggle is shown on mobile, where a table view is unlikely to be usable. | Hide the toggle `<md` and force board view. | Needs checking |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 11 | Medium | **React hydration mismatch (#418) on every load** (PS-B1). `PAGEERROR Minified React error #418` (text content / element mismatch). Probable cause: `isAuthenticated = typeof window !== "undefined" ? authStore.isAuthenticated() : false` (problem-statements-client.tsx:59-60) — the server renders without the Browse/Participating `Tabs` (`isAuthenticated && …`, :208) and the client renders them, so React discards the server HTML (layout shift, lost SSR benefit). | Read auth in an effect/`useSyncExternalStore` with a server snapshot of `false`, or render the tabs unconditionally (all dashboard users are authenticated by the route guard). | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 3 columns, page 1,454px, pagination visible. |
| Tablet 768×1024 | Toolbar wraps; no clipping (automated `wide` empty). 2 columns, 2,437px. |
| Mobile 390×844 | Toolbar on 2 rows (search; selects + toggle); 1 column, 3,653px. Good. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Search input unlabeled | Automated `unlabeled: "Search by title, description or company…"` | Medium | `aria-label="Search problem statements"`. |
| Whole card is a `<button>` containing an `h3`: name = full card text; headings inside buttons are flattened by AT | problem-statement-card.tsx:37-56 | Low | Make the title a button/link with a stretched hit area; keep the rest as plain content. |
| Card has no explicit `focus-visible` ring (relies on browser default) | :40 | Low | Add the same ring as Search cards. |
| Low-contrast "Open" chip | [DS-05](../shared/buttons-and-colour.md) | Low | Token fix. |
| View toggle has `aria-label`s and `title`s — good | view-toggle.tsx:20-24 | — | Reuse. |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Preview | Title, facts, body, Submit Solution, I'm Trying It | Keep |
| Join and Submit solution | Small dialogs | Keep; say whether a submission can be edited |

**Drawn above:** Accessible campus maps for wheelchair users; Your submission; Leave this problem statement?; Withdraw your submission?.

## Table, modal, sheet or page?

**Ticket cards** by deadline, with the existing **table** in list view. A **dialog** previews; the full page is one click away.

## Data and images kept

Nothing is removed. Browse and Participating, search, category, status, sort, view switch; per card: company, status, title, summary, category, skills, participants, deadline.

## Field check

20 of the 26 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** View details; Filter by category; Filter by status; Sort by; Layout.

## Components

- **Reuse as they are:** `PageHeader`, `Tabs`, `Card`, `Badge`, `Table`, `Dialog`, `Pagination`

[Back to the index](../README.md)
