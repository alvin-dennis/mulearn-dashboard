# Mentor sessions

| | |
|---|---|
| **Route** | `/dashboard/mentor/sessions` |
| **Score today** | 4/10 |
| **How it was checked** | browser: mentor (requests refused), create dialog, then compared with the second audit you supplied |
| **Findings** | 1 critical, 3 high, 3 medium, 2 low |

The server refuses the request and the page answers with a riddle.

**What makes this page its own:** The week sits on top like a timetable; below it, every session and request in one paged table.

## Existing UI

**Page**

![Existing: Mentor sessions, page](../assets/existing/mentor_mentor_sessions.webp)

**New session**

![Existing: Mentor sessions, new session](../assets/existing/mentor_mentor_sessions.modal1.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Mentor sessions](../assets/proposed/mentor_sessions.light.webp)

### Dark theme

![Proposed, dark: Mentor sessions](../assets/proposed/mentor_sessions.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No sessions yet | Plan your first one. It takes two minutes. | New Session |
| No grant | Mentoring opens once you're approved | You need an active mentor grant to create sessions. | View application |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Critical | A refused request shows "Nothing here. Yet. Curiosity doesn't always find answers on the first try." | Seen, with 403 responses | Say mentoring opens after approval. |
| 2 | High | New Session opens a full form, then says a mentor grant is needed. | Seen | Check first, and explain at the button. |
| 3 | Medium | Date fields have heavy blue outlines, like selected items. | Seen | Normal field border. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **Locked in the sidebar, fully open on the page** (MENT-SESS-01). The nav row is a lock icon and a non-link, but the URL renders the whole workspace, and it is linked from Home (`upcoming-sessions-card.tsx:54`, `session-requests-card.tsx:47`) and from the mentor profile (`sessions-tab.tsx:52-103`, `mentor-profile-sidebar.tsx:42`). The page never checks approval and the "New Session" CTA is always enabled ([`sessions-page.tsx:485-491`](../../../src/features/mentor/sessions/components/sessions-page.tsx#L485)). | Wrap the page in the shared `MentorAccessGate` ([Mentor home and application](../mentor/home.md)). While unapproved, show the locked panel with the application status, and keep tabs and CTA hidden or disabled. | The cited code is unchanged |
| 5 | High | **Icon-only row actions without accessible names** (MENT-SESS-04). Copy Session ID, Edit, Participants, Mark Complete, Delete and Award Karma are `size="icon"` buttons with **no `aria-label`**. The name lives only in a Radix tooltip ([`sessions-page.tsx:136-227`](../../../src/features/mentor/sessions/components/sessions-page.tsx#L136); only "Join meeting" and "View location on map" have labels, `:105`, `:124`). Disabled buttons (Copy when not scheduled, Edit when terminal) also get no tooltip, because disabled elements don't fire hover. | Use the shared `RowActionButton` (as Mentor Verification does) with `aria-label="{action} {session title}"`. Collapse rarely used actions (Copy ID, Delete, Karma) into a "⋯" menu, leaving Join + Edit + Complete visible. | The cited code is unchanged |
| 6 | Medium | **403 shown as "Nothing here. Yet. Curiosity doesn't always find answers…"** (MENT-SESS-02). `useSessions` and `usePendingSessions` are read for `data`/`isLoading` only ([`sessions-page.tsx:251-264`](../../../src/features/mentor/sessions/components/sessions-page.tsx#L251)). Both list calls return 403, and the table renders the default `no-results` `StateDisplay` (`:179`) with learner-exploration copy ([DS-19](../shared/states.md)). | Distinguish locked (403) → gate, error → `QueryErrorState` + Retry, and empty → "No upcoming sessions. Schedule one for your IG. [New session]". | The cited code is unchanged |
| 7 | Medium | **New Session dialog: blocker is a muted note, "Create Session" stays enabled, jargon "mentor grant"** (MENT-SESS-03). In place of the scope picker, the dialog shows a dashed grey box: "You need an active mentor grant for an interest group, campus or company to create a session." ([`session-create-dialog.tsx:283`](../../../src/features/mentor/sessions/components/session-create-dialog.tsx#L283)). The rest of the form (dates, mode, link, repeat) is editable, and "Create Session" is enabled. | Don't open the form when there is no scope. Show `MentorAccessNotice` ("Sessions unlock when your mentor application is approved" / "Pick an IG you mentor") with a link. If the form opens, disable submit and style the note as a warning, not placeholder grey. | The cited code is unchanged |
| 8 | Low | **"Copy Session ID" as the way to invite learners** (MENT-SESS-05). The only sharing affordance copies the raw session UUID ([`sessions-page.tsx:142-149`](../../../src/features/mentor/sessions/components/sessions-page.tsx#L142)), which learners must paste into a "Join session" dialog. | "Copy invite link" (`/dashboard/sessions/{id}`) that opens the join flow directly. | The cited code is unchanged |
| 9 | Low | **Vocabulary drift: student / learner / mentee** (MENT-SESS-06). The tab is "Student Requests", the sibling page is "Mentees", and the rest of the product says "learners". | Use "Learner requests" (or "Mentee requests") everywhere. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Layout fine; the locked sidebar row is below the fold (MENT-02). |
| Tablet 768×1024 | Fits; full sidebar kept ([DS-16](../shared/app-shell.md)). |
| Mobile 390×844 | Header and CTA fit; tabs fit at 390px ("Student Requests" is the widest). A populated table with up to 8 icon actions will need a card layout ([DS-14](../shared/tables.md)). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Disabled icon buttons give no reason | sessions-page.tsx:150,165 | Medium | Keep focusable with `aria-disabled` + tooltip text |
| Locked nav row unreadable when active (muted text on blue, 70% opacity) | This page | Medium | See MENT-04 |
| Status chips are raw palette tints, contrast not tokenised ([DS-05](../shared/buttons-and-colour.md)/[DS-08](../shared/design-direction.md)) | sessions-page.tsx:55-66 | Low | Status tokens |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| New Session | Long dialog | Sheet, with recurrence under Repeat |
| Session details, feedback, cancel | Dialogs | Row opens a sheet; Cancel asks and says who is told |

**Drawn above:** New Session; Intro to React hooks: 28 participants; Verify Session Request; Edit participant; Award Karma; Mark Session as Completed?; Session form: more options.

## Table, modal, sheet or page?

Paged **table**. New Session is a **sheet**. Participants open in a **sheet**; verifying a request is a **dialog**.

## Data and images kept

Nothing is removed. Upcoming, All Sessions, Student Requests; title, IG, mode, start, status, series; copy session ID, participants, attendance, mark complete, edit, delete; form: session for, title, description, start, end, mode, link or place, repeat with frequency, interval and end date.

## Field check

69 of the 76 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Delete Session; Delete; Edit participant attendance & notes; User MUID / ID; Cannot edit a session that is.

## Components

- **Reuse as they are:** `Tabs`, `Table`, `Sheet`, `Form`, `CustomDateTimePicker`, `Badge`, `StateDisplay`, `ConfirmDialog`
- **New shared component:** `AccessNotice` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
