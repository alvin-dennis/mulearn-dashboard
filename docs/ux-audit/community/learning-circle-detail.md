# Learning circle

| | |
|---|---|
| **Route** | `/dashboard/learning-circle/[id]` |
| **Score today** | 5/10 |
| **How it was checked** | browser: learner, not a member; lead tools from code, then compared with the second audit you supplied |
| **Findings** | 1 high, 9 medium, 4 low |

The circle's name is buried under a generic heading, and a visitor is told to schedule a meeting they cannot create.

**What makes this page its own:** The next meeting is a ticket at the top, because that's why members open this page.

## Existing UI

**Page**

![Existing: Learning circle, page](../assets/existing/student_learning-circle_d2820fc7-0455-4a43-a6d2-45469dd2eca2.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Learning circle](../assets/proposed/community_learning-circle-detail.light.webp)

### Dark theme

![Proposed, dark: Learning circle](../assets/proposed/community_learning-circle-detail.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No meetings | No meetings yet | Schedule the first one so members can RSVP. | Schedule Meeting |
| Waiting to join | Your request is with the lead | You'll get a notification when it's accepted. | Browse circles |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | "Schedule a meeting to get started" shows to people who are not members. | [`circle-detail.tsx:370`](../../../src/features/learning-circle/components/circle-detail.tsx#L370) | "No meetings yet. Join to hear about the first one." |
| 2 | Medium | The first heading is "Learning Circle — Web Develop…", with the real name below it. | [`circle-detail.tsx:217`](../../../src/features/learning-circle/components/circle-detail.tsx#L217) | Name first, group as a badge. |
| 3 | Medium | "#0 Rank" and "0 Karma" look like results. | Seen | "Not ranked yet". |
| 4 | Medium | The active tab underline is red, like an error. | Seen | Use `Tabs`. |
| 5 | Low | Member labels Elite, Pro, Active and New are never explained. | [`member-list.tsx:55`](../../../src/features/learning-circle/components/member-list.tsx#L55) | A tooltip with the rule. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 6 | Medium | **Inverted hierarchy: label, badge and Join button above the circle's name** (LC-D-01). Order is "Learning Circle — AI" / "Active" → Join Circle → college → `h1` ([`circle-detail.tsx:150-220`](../../../src/features/learning-circle/components/circle-detail.tsx#L150)). | Header: IG chip · college → `h1` title → description → meta row (lead, members, karma) → primary action ("Join circle") on the right (desktop) / full-width below (mobile). | The cited code is unchanged |
| 7 | Medium | **"Active" badge is hard-coded and looks like a button** (LC-D-02). `<span …border…>Active</span>` is static text (lines 157-162) — every circle, including inactive ones, says "Active". Its bordered style matches the outline buttons. | Derive from data (e.g. last meeting within 30 days) or remove; use a `Badge` style, not a bordered button look. | From the second audit |
| 8 | Medium | **Circle lead listed, but Members says "No members yet"** (LC-D-03). "Circle Lead: SJCstudent" while the Members card shows "No members yet — Members will appear here once they join"; the list card also says "0 members". | Always include the lead in Members (with a "Lead" badge) and count them. | From the second audit |
| 9 | Medium | **Meeting cards: colour-only status, meaningless letter avatars, date without time** (LC-D-04). Status is a 40×6px colour bar plus a pulsing dot ([`meeting-card.tsx:40-57`](../../../src/features/learning-circle/components/meeting-card.tsx#L40)); the purple circle shows the first letter of the *location* ("S" for Seminar Hall, "O" …, line 74); date "24 Dec - 2026" (line 77) with no time; the title link is only 19px tall. | Text status badge ("Ended", "Live", "Sat 28 Dec · 7:00 pm"), location with a pin icon instead of a letter, whole card as a link. | The cited code is unchanged |
| 10 | Medium | **Join gives no explanation of approval** (LC-D-07). "Join Circle" calls `joinCircle.mutate` (line 100); afterwards the button may turn into a "Requested" pill (pending approval) — but before clicking nothing says the lead must approve. | Label "Request to join" when approval is required, with helper text "The circle lead will approve your request"; success toast with what happens next. | From the second audit |
| 11 | Low | **Metrics row repeats the category and shows empty numbers** (LC-D-05). Metrics chips "#0 Rank", "0 Karma", "AI" (the IG again; already in "Learning Circle — AI"). | Show "Unranked" or hide when 0; drop the IG chip here. | From the second audit |
| 12 | Low | **Single fake tab, generic "Back"** (LC-D-06). "Meetings" with a red underline as if one of several tabs (lines 280-300); back link reads only "Back" (140-147) while siblings say "Back to Circles"/"Back to Circle". | Plain `h2` "Meetings"; "← Learning Circles". | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 13 | Medium | **Infinite spinner when the circle can't be loaded** (LC-D-B1). `if (isLoading \|\| !circle)` renders a spinner (lines 115-121), so a failed or empty response spins forever. | Not-found / error state with a way back. | From the second audit |
| 14 | Low | **Status badge always "Active"** (LC-D-B2). Hard-coded "Active" (lines 157-162). (UI side in LC-D-02.) | Real status. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Two columns; Members card is a large grey empty box. |
| Tablet 768×1024 | [DS-16](../shared/app-shell.md); single column; Members below meetings. |
| Mobile 390×844 | Stacks cleanly; Circle lead / Metrics labels above values; Join button small (36px) and left-aligned. | desktop · tablet · mobile.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Meeting status conveyed by colour bar/dot only | [`meeting-card.tsx:40-57`](../../../src/features/learning-circle/components/meeting-card.tsx#L40) | Medium | Text badge |
| Meeting title links 19px tall | Automated `small` | Medium | Whole-card link, ≥ 44px |
| Pulsing dot animation without reduced-motion guard | Source 51-56 | Low | `motion-safe:animate-ping` ([DS-02](../shared/design-direction.md)) |
| "Members" is an `h3` with no `h2`; 10px avatar letters | Automated headings; source 73 | Low | Heading order; [DS-04](../shared/design-direction.md) |
| Join button uses brand blue (white text 3.88:1) | [DS-18](../shared/buttons-and-colour.md) | Medium | Token fix |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Create / Edit Meeting | Long dialogs with recurrence | Sheet with When, Where, Repeat |
| Invite and requests | Inline section with search | Keep inside the Invitations tab |
| Edit Circle, Transfer Lead, Leave Circle | Small dialogs | Keep; Transfer needs the new lead's name in the button |
| Delete Circle | "All meetings and data" | Add the member and meeting counts |

**Drawn above:** Schedule a Meeting; Transfer circle lead; Delete "Figma Fridays"?; Invite by MUID; Edit circle; Transfer Lead Role; Leave Circle?; Schedule meeting: every option.

## Table, modal, sheet or page?

Page with **tabs** (Meetings, Members, Invitations for leads). Lead forms are **dialogs**; Schedule Meeting is a **sheet** because it has recurrence and place fields.

## Data and images kept

Nothing is removed. Status, join and leave, organisation, name, description, lead, rank, karma, interest group, next suggested meeting, meetings with RSVP, members with level tag; for leads: invites, requests, edit, transfer, delete.

## Field check

49 of the 64 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Learning Circle Details; Schedule a meeting to get started; Selected; Click to remove RSVP; Remove selected user; Circle Name; Update circle details; Monday; Tuesday; Wednesday; Thursday; Saturday; Sunday; Date & time above; Cadence below.

## Components

- **Reuse as they are:** `Tabs`, `Card`, `Avatar`, `Badge`, `Dialog`, `Sheet`, `ConfirmDialog`, `StateDisplay`

[Back to the index](../README.md)
