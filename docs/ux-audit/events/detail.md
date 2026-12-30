# Event

| | |
|---|---|
| **Route** | `/dashboard/events/[id]` |
| **Score today** | 5/10 |
| **How it was checked** | browser: learner, then compared with the second audit you supplied |
| **Findings** | 4 high, 3 medium, 3 low |

Good structure, conflicting messages: two ways to say yes, two "Upcoming" labels and an unknown place for an online event.

**What makes this page its own:** The poster stays whole and readable; registering stays in view beside it with the deadline as a bar.

## Existing UI

**Page**

![Existing: Event, page](../assets/existing/student_events_93c6859b-63bc-4054-9a4b-eeca8b42341e.webp)

**Dark**

![Existing: Event, dark](../assets/existing/student_events_93c6859b-63bc-4054-9a4b-eeca8b42341e.dark.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Event](../assets/proposed/events_detail.light.webp)

### Dark theme

![Proposed, dark: Event](../assets/proposed/events_detail.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Closed | Registration closed on 7 Jan | You can still follow the event. | See other events |
| Not enough karma | This event needs 500 karma | You have 320. These tasks get you there. | Find tasks |
| Live | Live Now | The event is on. Join from here. | Join Meeting |
| Cancelled | This event was cancelled | You don't need to do anything. | See other events |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | "Register Now" and "I'm Going" sit together with no difference explained. | Seen | Register is the main action; "I'm Going" becomes "Interested", with a line of help. |
| 2 | High | "Location TBA" shows on an online event. | Seen. Also in the second audit (EVT-D-04) | Hide it when the mode is Online. For online events show "Online · Google Meet" instead of a location; label the scope chip ("Open to: everyone"). |
| 3 | Medium | "Join Meeting" shows before registering. | Seen. Also in the second audit (EVT-D-07) | Show it once registered, or say it is open to all. Confirm with product; if gated, show "Link available after registering". |
| 4 | Medium | With no cover, the hero is a black block, and white in dark mode. | Seen. Also in the second audit (EVT-D-05) | Skip the hero and use the page heading. Without an image, render a compact header (title + tags on `bg-card`), or a brand pattern with fixed dark colours. |
| 5 | Low | "Global Ig" and "4:30 pm onwards" have no time zone. | Seen | "Global interest group", "4:30 pm IST". |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 6 | High | **Tablet: hero title collides with back button, status pill and tags** (EVT-D-01). At `md` the hero becomes `aspect-[4/1]` (event-hero-banner.tsx:28): with the sidebar open ([DS-16](../shared/app-shell.md)) the hero is ~490×122px, but the two-line `text-4xl` title plus tags need ~170px. Absolutely positioned content overflows upward. | Use `min-h-[200px]` with flow layout instead of a fixed `4/1` ratio, or keep `16/9` until `lg`. | From the second audit |
| 7 | High | **Tablet: fixed CTA bar spans under the sidebar and covers content** (EVT-D-02). The bar is `fixed inset-x-0 bottom-0 … lg:hidden` (event-mobile-bar.tsx:20) — full-width while the sidebar is visible at 768px. Its left half (event title/date) is hidden behind the sidebar; the page has no bottom padding, so the bar covers the Organizer card. | Show the bar only `<md`, or offset it by the sidebar width (`md:left-[240px]`), and add `pb-20` to the page when the bar is shown. | From the second audit |
| 8 | Medium | **Three competing registration CTAs** (EVT-D-03). On mobile the user sees "Register" (fixed bar, black), "Register Now" (blue gradient) and "I'm Going · 0" (outline) — two of them do the same thing, and "I'm Going" sounds like registering but only records interest. | One primary "Register" (same style everywhere), one secondary "Interested ♡" toggle. Hide the card's Register button when the fixed bar is visible, or vice-versa. | From the second audit |
| 9 | Low | **Redundant status and minor copy issues** (EVT-D-06). "Upcoming" appears twice (hero pill and registration card). Organiser subtitle reads "Global Ig" (should be "Global IG"). Tab title is the static "Event Details \| μLearn" (page.tsx:5), not the event name. | Keep status in one place (registration card); fix casing; `generateMetadata` with the title. | From the second audit |
| 10 | Low | **Back uses history instead of a route** (EVT-D-08). `router.back()` (event-hero-banner.tsx:49). | `<Link href="/dashboard/events">` with text "Events" (Problem Statements detail does this well). | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Good two-column layout; empty black hero. |
| Tablet 768×1024 | Hero overlap (EVT-D-01), fixed bar under sidebar (EVT-D-02). |
| Mobile 390×844 | Stacks well; fixed bar works; triple CTA (EVT-D-03). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Back button is icon-only but labelled "Go back" — OK; size-9 (36px) | event-hero-banner.tsx:46-54 ([DS-09](../shared/forms.md)) | Low | 44px on touch. |
| Fixed bar overlaps content (no bottom padding) | EVT-D-02 | Medium | `pb-20` when bar visible. |
| "11d left" orange small text | Registration card ([DS-05](../shared/buttons-and-colour.md)) | Low | Use foreground text + orange bar only. |
| Status pill pulse (`animate-pulse` for Live) without reduced-motion | event-hero-banner.tsx ([DS-02](../shared/design-direction.md)) | Low | `motion-safe:`. |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Map | Full-size map | Keep, for events with a place |
| Collaborators | Sheet of invites for organisers | Keep as a sheet |

**Drawn above:** Event location map.

## Table, modal, sheet or page?

Page with a side card for registration, fixed to the bottom on phones. Map and collaborators open in **dialogs**, as now.

## Data and images kept

Nothing is removed. Cover and banner, status, tags, title, dates, time, place, mode, scope, about, venue with map or join link, minimum karma, user limit, registration deadline, Register Now, I'm Going, tasks with karma, partners, co-owners, organiser, share.

## Field check

17 of the 20 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Event Details; Happening Now; Need more karma.

## Components

- **Reuse as they are:** `Card`, `Badge`, `Button`, `Avatar`, `Alert`, `EventVenueSection`, `ExpandableMapDialog`

[Back to the index](../README.md)
