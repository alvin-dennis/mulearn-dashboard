# My sessions

| | |
|---|---|
| **Route** | `/dashboard/sessions` |
| **Score today** | 5/10 |
| **How it was checked** | browser: learner and mentor, request dialog, then compared with the second audit you supplied |
| **Findings** | 2 high, 4 medium, 3 low |

Empty states are clear, but the request form opens for people who cannot use it.

**What makes this page its own:** Sessions look like tickets: date first, then who and what.

## Existing UI

**Page**

![Existing: My sessions, page](../assets/existing/student_sessions.webp)

**Request**

![Existing: My sessions, request](../assets/existing/student_sessions.modal1.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: My sessions](../assets/proposed/learner_sessions.light.webp)

### Dark theme

![Proposed, dark: My sessions](../assets/proposed/learner_sessions.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No sessions to join right now | Sessions from your interest groups will appear here. | Request Session |
| No group | Join an interest group first | Sessions are run by mentors of your groups. | Browse interest groups |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Someone in no interest group can fill the whole form and never submit it. | Seen: "You're not part of any Interest Group yet". Also in the second audit (SESS-01) | Replace the form with that message and a Join button. |
| 2 | High | The end time defaults to the start time. | Seen: both 4:05 PM. Also in the second audit (SESS-02) | Default to one hour later. |
| 3 | Medium | No Cancel button. | Seen | Add Cancel. |
| 4 | Low | The empty-state text runs edge to edge on a phone. | Seen at 390px | Use `StateDisplay`. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | Medium | **Mentor and Company accounts see the learner page and its CTA** (SESS-03). No route rule, so Mentors (who have `/dashboard/mentor/sessions`) and Companies get "My Sessions" with "Request Session". | Add a route-access rule mirroring the commented nav `dynamicCheck`, and redirect Mentors to `/dashboard/mentor/sessions` with a note. | From the second audit |
| 6 | Medium | **Orphaned from navigation** (SESS-04). Nav item commented out; no links from home, IG pages or notifications (grep). | Either restore the item (rename "Mentor sessions" to avoid the Mentor clash) or surface sessions inside each Interest Group page and link "My requests" from there. | From the second audit |
| 7 | Medium | **Failed loads look like "no sessions"** (SESS-05). `AvailableSessionsList` reads only `isLoading` (available-sessions-list.tsx:145-177); errors fall through to "No sessions available to join right now." ([DS-19](../shared/states.md)). | Handle `isError` with `StateDisplay variant="error"` + Retry. | From the second audit |
| 8 | Low | **Empty state doesn't help the user act** (SESS-06). "Scheduled sessions from your Interest Groups will appear here." (12px) with no link to IGs or to "Request Session". | Add "Browse Interest Groups" and "Request a session" actions to the empty state; 14px secondary text. | From the second audit |
| 9 | Low | **Ad-hoc header; crowded on mobile** (SESS-07). `h1` + Button in a `justify-between` row (student-sessions-page.tsx:17-26), no description. | `PageHeader` with description ("Mentor-led sessions in your Interest Groups") and the action wrapping under the title on mobile. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Fine; content occupies the top 370px. |
| Tablet 768×1024 | Same layout; no clipping found. |
| Mobile 390×844 | Header row crowded (SESS-07); tab list fits; dialog not checked on mobile. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Error state missing (no announcement of failure) | available-sessions-list.tsx:145 | Medium | Error `StateDisplay` |
| My Requests table: shared Thead/Table issues | [DS-21](../shared/tables.md) | Medium | [DS-21](../shared/tables.md) |
| 11px status chips | available-sessions-list.tsx:69 | Low | [DS-04](../shared/design-direction.md) |
| CTA white on brand blue | [DS-18](../shared/buttons-and-colour.md) | Medium | [DS-18](../shared/buttons-and-colour.md) |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Request a Session | Eight fields in a dialog | Sheet with Cancel, one-hour default and a group check first |

**Drawn above:** Request a Session; Rate this session; Session options.

## Table, modal, sheet or page?

**Ticket cards** for sessions, **table** for My Requests. Request is a **sheet** because it has eight fields.

## Data and images kept

Nothing is removed. Available, My Requests, History & Invites; request fields: interest group, title, description, start, end, mode, max participants, meeting link.

## Field check

26 of the 27 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Approved! your session is live.

## Components

- **Reuse as they are:** `Tabs`, `Table`, `Sheet`, `Form`, `CustomDateTimePicker`, `StateDisplay`, `Alert`

[Back to the index](../README.md)
