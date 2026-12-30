# Circle meeting

| | |
|---|---|
| **Route** | `/dashboard/learning-circle/[id]/meeting/[meet_id]` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 2 high, 4 medium, 3 low |

Handles many states well (live, upcoming, ended, not a member), but puts all of them and three forms on one screen.

**What makes this page its own:** The page follows the meeting: a ticket before it, a code during it, reports after it.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Circle meeting, laptop](../assets/existing/code_community_circle-meeting.webp)

**Phone**

![Existing: Circle meeting, phone](../assets/existing/code_community_circle-meeting-phone.webp)

**Dialog: Delete Meeting**

![Existing: Circle meeting, dialog: delete meeting](../assets/existing/code_community_circle-meeting.modal-delete-meeting.webp)

**Dialog: Join Meeting QR code**

![Existing: Circle meeting, dialog: join meeting qr code](../assets/existing/code_community_circle-meeting.modal-share-qr.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Circle meeting](../assets/proposed/community_circle-meeting.light.webp)

### Dark theme

![Proposed, dark: Circle meeting](../assets/proposed/community_circle-meeting.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Not a member | Join the circle first | Members can RSVP and join its meetings. | Go to Circle |
| Before it starts | Joining opens at 6:00 PM | Your lead will share a 6-character code. | Remove RSVP |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | The main action changes with time (RSVP, join, report), but nothing says what comes next. | [`meeting-detail-view.tsx:508`](../../../src/features/learning-circle/components/meeting-detail-view.tsx#L508) | One status alert at the top with the current step. |
| 2 | Medium | "Join opens at start" is a disabled button. | [`meeting-detail-view.tsx:530`](../../../src/features/learning-circle/components/meeting-detail-view.tsx#L530) | "Opens Sat 4:30 PM" with Add to calendar beside it. |
| 3 | Medium | Reports depend on one another ("Submit your attendee report first"). | [`attendee-report-view.tsx:76`](../../../src/features/learning-circle/components/attendee-report-view.tsx#L76) | Number the two steps. |
| 4 | Low | Several labels are under 12px. | Code | 12px minimum. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | Medium | **Non-member banner looks disabled, precedes the title and doesn't offer Join** (LC-MEET-01). Grey bordered box with `h3` placed before the page `h1` ([`meeting-detail-view.tsx:390-420`](../../../src/features/learning-circle/components/meeting-detail-view.tsx#L390)); CTA "Go to Circle" duplicates "Back to Circle". | Info `Alert` (blue/neutral) *below* the meeting header: "Join Test Learning Circle to RSVP" + "Request to join" button (same mutation as circle page); drop "Go to Circle". | The cited code is unchanged |
| 6 | Medium | **Two different status languages for meetings** (LC-MEET-04). Detail page: text badges ("Live Now", "Ended", "Recurring", …; `STATUS_CONFIG`, lines 60-96). Circle page cards: unlabeled colour bars + pulsing dot ([`meeting-card.tsx:40-57`](../../../src/features/learning-circle/components/meeting-card.tsx#L40)). | Extract `getStatus` + badge into a shared `MeetingStatusBadge` used by both. | The cited code is unchanged |
| 7 | Low | **Attendee count shown twice; empty attendee box for non-members** (LC-MEET-02). "Attendees · 0 Joined" in the meta grid and "Attendees (0 joined)" as the next section header with a large empty box. | Keep the count in the meta row only; show the list section only when there are attendees (or show "Attendees appear after check-in"). | From the second audit |
| 8 | Low | **Mobile meta stacks into a 330px column of label/value pairs** (LC-MEET-03). The 4-column meta becomes four stacked blocks with ~30px gaps. | 2×2 grid on mobile, or one line each with icon + value ("📅 Dec 24, 2026 · 7:13–8:43 PM"). | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 9 | High | **Meeting shows "Live Now" four days after it ended** (LC-MEET-B1). Badge "Live Now", subtitle "1h 30m • Live now", green dot; the description even reads "Past session 2". `getStatus` trusts `is_started` and otherwise treats any past start time as live; it never compares the computed end time (`getEndTime`, lines 115-122) with now ([`meeting-detail-view.tsx:124-155`](../../../src/features/learning-circle/components/meeting-detail-view.tsx#L124)). The circle page's cards show the same "live" state. desktop. | "Ended". | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Fine layout; wrong status. |
| Tablet 768×1024 | [DS-16](../shared/app-shell.md); meta grid wraps to 2 columns. |
| Mobile 390×844 | Banner CTA becomes full width (good); meta stacked (LC-MEET-03). | desktop · tablet · mobile.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| `h3` banner heading before the `h1` | Automated headings | Medium | Move banner after header / use non-heading text |
| "Live Now" green text on green tint | Screenshot; [DS-05](../shared/buttons-and-colour.md) | Low | Token fix |
| Green dot next to "Meeting — AI" conveys status by colour only | Screenshot | Low | Remove (badge already states it) |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Join Meeting | Six-character code | Keep; auto-capitals and paste support |
| QR code | Lead shows it on screen | Keep; make it large, with the code under it |
| Edit / Delete Meeting | Dialogs | Name the meeting and say who is notified |

**Drawn above:** Join Meeting; Edit Meeting; Attendee Report; Delete this meeting?.

## Table, modal, sheet or page?

Page. Code entry and QR are **dialogs**; reports are inline **cards** after the meeting ends.

## Data and images kept

Nothing is removed. Status, title, date, time, duration, place or link, attendees, created by, recurrence, meeting code, two QR codes, RSVP, join, leave, attendees CSV, attendee report, meeting report.

## Field check

38 of the 42 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Upcoming; Click to remove RSVP; Attendee Report Locked; Meeting Mode.

## Components

- **Reuse as they are:** `Badge`, `Card`, `Alert`, `Dialog`, `Avatar`, `Form`, `StateDisplay`

[Back to the index](../README.md)
