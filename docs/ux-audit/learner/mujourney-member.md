# Another member's journey

| | |
|---|---|
| **Route** | `/dashboard/mujourney/[muid]` |
| **Score today** | 4/10 |
| **How it was checked** | browser: learner, private member; success view from code, then compared with the second audit you supplied |
| **Findings** | 1 high, 1 medium, 5 low |

A private profile is reported in red as a failure.

**What makes this page its own:** The same path, with someone else's progress on it and a clear way back.

## Existing UI

**Private**

![Existing: Another member's journey, private](../assets/existing/student_mujourney_adityamenon-mulearn.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Another member's journey](../assets/proposed/learner_mujourney-member.light.webp)

### Dark theme

![Proposed, dark: Another member's journey](../assets/proposed/learner_mujourney-member.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Private | This journey is private | The member has a private profile, so their tasks aren't shown. | Back to µJourney |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | "Failed to load journey" in red describes a privacy choice as an error. | Seen. Also in the second audit (MUJ-U-01) | Neutral "This journey is private". |
| 2 | Medium | "Back to MuJourney" spells the name differently from the menu. | Seen | "Back to µJourney". |
| 3 | Low | When it loads, nothing says whose journey it is beyond the address. | [`MuJourneyDashboard.tsx`](../../../src/features/mujourney/components/MuJourneyDashboard.tsx) | Put the member's name in the title. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Low | **No heading and odd vertical centring in error/loading states** (MUJ-U-02). No `h1`; `min-h-screen` inside the content card centres the message ~470px down on mobile. | Use `StateDisplay` (top-aligned, `h1` title). | From the second audit |
| 5 | Low | **Title uses the raw MUID ("x@mulearn's Journey") instead of the person's name** (MUJ-U-03). `displayName = decodeURIComponent(muid)` ([`mujourney-client.tsx:93-104`](../../../src/app/%28dashboard%29/dashboard/mujourney/%5Bmuid%5D/mujourney-client.tsx#L93)); `subtitle` is an empty template string. | Show full name + avatar + "Level 3 · 1,240 karma", link to `/profile/{muid}`. | The cited code is unchanged |
| 6 | Low | **"Back to MuJourney" ignores where the viewer came from** (MUJ-U-04). Hard link to `/dashboard/mujourney` (85-87, 97-102); label uses "MuJourney" while the nav says "µJourney". | "← Back to {name}'s profile" when a profile is known; otherwise breadcrumb "µJourney › {name}". | From the second audit |
| 7 | Low | **Other users' unfinished tasks are labelled "pending"** (MUJ-U-05). `LevelCard` → `TaskList` labels every incomplete task "pending" (see [µJourney](../learner/mujourney.md) MUJ-02). | Show only completed tasks (with date) and a count "12 of 40 tasks done" for a public view. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Error text centred in a tall card. |
| Tablet 768×1024 | Same; [DS-16](../shared/app-shell.md). |
| Mobile 390×844 | Same; message at mid-screen. Populated view would inherit MuJourney's horizontal carousels (see page-mujourney MUJ-03). | desktop · tablet · mobile.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| No `h1` in any non-populated state | Automated `h1: 0` | Medium | `StateDisplay` with heading |
| Loading spinner has text but no `role=status` | Source 68-75 | Low | `role="status"` / `aria-live="polite"` |
| Red text for a non-error state conveys false severity | Screenshot | Low | Neutral styling |

## Modals and sheets

**Drawn above:** Ship a CI pipeline.

## Table, modal, sheet or page?

Same list as µJourney, read-only. Task sheet without submit steps.

## Data and images kept

Nothing is removed. The member's journey, or the private message with a back button.

## Field check

5 of the 13 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** MuJourney; Scroll left; Scroll right; Close panel; Task Details; Published Info; View; Your Learning Path.

## Components

- **Reuse as they are:** `StateDisplay`, `Tabs`, `Button`

[Back to the index](../README.md)
