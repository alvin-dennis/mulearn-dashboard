# Mentees

| | |
|---|---|
| **Route** | `/dashboard/mentor/mentees` |
| **Score today** | 3/10 |
| **How it was checked** | browser: mentor (requests refused), then compared with the second audit you supplied |
| **Findings** | 1 critical, 7 medium, 2 low |

Three messages for one situation, all wrong: "0 mentees", "No data to display" and "No mentees yet". The server had refused access.

**What makes this page its own:** Attendance tells the story: last status first, then how often they came and what they thought.

## Existing UI

**Page**

![Existing: Mentees, page](../assets/existing/mentor_mentor_mentees.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Mentees](../assets/proposed/mentor_mentees.light.webp)

### Dark theme

![Proposed, dark: Mentees](../assets/proposed/mentor_mentees.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No mentees yet | People appear here after they attend one of your sessions. | New Session |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Critical | A 403 looks like having no mentees. | Seen; [`mentees-page.tsx`](../../../src/features/mentor/mentees/components/mentees-page.tsx). Also in the second audit (MENT-MEE-03) | Access notice. Render `QueryErrorState` (already used on Home, [`mentor-home.tsx:98-105`](../../../src/features/home/components/mentor-home.tsx#L98)) with Retry on `isError`, and the locked panel on a 403. |
| 2 | Medium | Search and row count sit in two nested boxes. | Seen | One plain toolbar. |
| 3 | Medium | On a phone the Feedback column is cut off. | Seen at 390px | Rows become cards. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **Empty state says "nothing" three times and never says how mentees appear** (MENT-MEE-01). The header says "0 mentees", the shared table prints "No data to display" (Table.tsx), and the page adds "No mentees yet." below the table ([`mentees-page.tsx:200-204`](../../../src/features/mentor/mentees/components/mentees-page.tsx#L200)). None of them explains that mentees are learners who joined your sessions, or that sessions unlock after approval. | Hide the toolbar and table header when there are no rows. Show one `StateDisplay` with copy that matches the user's state: unapproved → shared locked panel ([Mentor home and application](../mentor/home.md)); approved with no sessions → "Learners who join your sessions appear here. [Create a session]". | The cited code is unchanged |
| 5 | Medium | **Not locked, but depends on a locked feature** (MENT-MEE-02). Sessions is locked for unapproved mentors, but Mentees, whose only data source is session participation, is a normal link ([`nav-config.ts:241-244`](../../../src/lib/nav-config.ts#L241) locks only `mentor-sessions` and `mentor-task-requests`). | Apply the same gate to every mentor page (`MentorAccessGate`, page-mentor §7). | File changed since; recheck when you fix it |
| 6 | Medium | **Table doesn't fit mobile; columns cut with no scroll cue** (MENT-MEE-04). Five columns (SL.NO, Mentee, Last Status, Sessions, Feedback) in a horizontally scrolling table. At 390px the "Feedback" header is cut to "Fe" and there is no scrollbar ([DS-14](../shared/tables.md), [DS-01](../shared/design-direction.md)). "SL.NO" spends a column on a row index. | Below `md`, render mentee cards (avatar, name + muID, "3 sessions · Attended", [Feedback]). Drop the SL.NO column. | From the second audit |
| 7 | Medium | **"Feedback" button is ambiguous: same label on every row, last session only** (MENT-MEE-05). Every row has an identical "Feedback" button that opens feedback for `mentee.last_session_id` only ([`mentees-page.tsx:168-184`](../../../src/features/mentor/mentees/components/mentees-page.tsx#L168)). Nothing says which session it refers to, and screen readers hear "Feedback" N times. | Label it "Give feedback for last session" with `aria-label="Give feedback to {name} for {session title}"`, or open the participant history (MENT-MEE-B1) and let the mentor pick a session. | The cited code is unchanged |
| 8 | Low | **Toolbar and header don't match sibling pages** (MENT-MEE-06). There is no page description (Task Requests has one), the toolbar is boxed twice, and "Rows per page" sits next to search even though pagination is client-side over a list that is usually short. The header is a hand-rolled `h1` instead of `PageHeader` ([DS-03](../shared/design-direction.md)). | Use `PageHeader` with title "Mentees" and description "Learners who have joined your sessions". Put a single search on the right. Move rows-per-page into the pagination footer. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 9 | Medium | **Participant history sheet can never be opened** (MENT-MEE-B1). The sheet is mounted ([`mentees-page.tsx:208-214`](../../../src/features/mentor/mentees/components/mentees-page.tsx#L208)), but its opener `_openParticipants` (`:86-88`) is never called (the underscore prefix silences the unused warning). The table has no row click. | Clicking a mentee (or a "History" action) opens `ParticipantHistorySheet`. | The cited code is unchanged |
| 10 | Low | **"Last session" may not be the latest** (MENT-MEE-B2). `fetchMentees` overwrites `last_session_id` with whichever item comes last in the response order ([`mentees.api.ts:37-45`](../../../src/features/mentor/mentees/api/mentees.api.ts#L37)). It only works if the API sorts oldest-first, and it reads a single, unpaginated response. | Last Status and Feedback refer to session B. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Table fills the width; the Mentoring sidebar group is invisible below the fold (MENT-02). |
| Tablet 768×1024 | Toolbar wraps (search above Rows per page) inside an oversized box; the active "Mentees" sidebar item is cut off by the footer. |
| Mobile 390×844 | Header row wraps ("Last Status" on two lines), Feedback column cut (MENT-MEE-04). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Search input has only a placeholder ([DS-21](../shared/tables.md)) | Results JSON `unlabeled: Search mentees...` | Medium | Visible or `sr-only` label |
| No live announcement of the result count when searching | mentees-page.tsx:100-105 | Low | `aria-live="polite"` on the count |

## Modals and sheets

**Drawn above:** Sneha Panicker; Session Participants: Intro to React hooks; Rate this session.

## Table, modal, sheet or page?

Paged **table**, with a **sheet** for one mentee's session history.

## Data and images kept

Nothing is removed. Count, search, rows per page, and columns Mentee, Last Status, Sessions, Feedback.

## Field check

19 of the 20 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Joined.

## Components

- **Reuse as they are:** `Table`, `SearchBar`, `Pagination`, `Sheet`, `StateDisplay`
- **New shared component:** `AccessNotice` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
