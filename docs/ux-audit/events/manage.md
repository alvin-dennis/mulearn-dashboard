# Manage events

| | |
|---|---|
| **Route** | `/dashboard/manage-events` |
| **Score today** | 6/10 |
| **How it was checked** | browser: mentor, enabler and company; create wizard, then compared with the second audit you supplied |
| **Findings** | 2 high, 5 medium, 4 low |

Clear counts and a good empty state. The create wizard is long for a first event.

**What makes this page its own:** Every event shows where it stands on the approval path, so nobody asks "is it live yet?".

## Existing UI

**Page**

![Existing: Manage events, page](../assets/existing/enabler_manage-events.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Manage events](../assets/proposed/events_manage.light.webp)

### Dark theme

![Proposed, dark: Manage events](../assets/proposed/events_manage.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No events yet | Create your first event and send it for approval. | Create Event |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Create Event fills the whole screen but closes like a dialog, so a stray Close can lose work. | Seen | Its own page with Save draft. |
| 2 | Medium | Four stat cards and a status select show the same groups twice. | [`manage-events-dashboard.tsx:80`](../../../src/features/events/components/manage-events-dashboard.tsx#L80) | Status tabs with counts; keep the totals inside them. |
| 3 | Medium | Category and type look like outlined buttons with no arrow. | Seen in the wizard | `Select` as used elsewhere. |
| 4 | Low | "Create your first event to get your dashboard rolling." | Seen | "Events you create show up here." |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | High | **Status filter and search are unlabeled** (MEVT-03). Status `SelectTrigger` shows only "All" (placeholder "Filter by status" appears only when empty, line 297); `SearchBar` input placeholder-only ([DS-21](../shared/tables.md)). The sort trigger is correctly `aria-label="Sort events"` (line 317). | `aria-label="Filter by status"` on the trigger and a visible prefix ("Status: All"); fix `SearchBar` once ([DS-21](../shared/tables.md)). | From the second audit |
| 6 | Medium | **Unverified Mentor and Company can start creating events without any approval context** (MEVT-01). "Create Event" opens the 6-step wizard for both accounts. The same Company account has Job/Task Management locked in the sidebar until verification, and the Mentor's mentoring items are locked until approval; Manage Events says nothing. | Show an inline `Alert` on the page and at wizard step 1 for unverified accounts ("Events you create will need campus/admin approval because your account is pending verification") or gate creation like company jobs. Confirm backend behaviour. | From the second audit |
| 7 | Medium | **Stat cards filter the list but never show which filter is active** (MEVT-02). Each stat card is a `<button>` that sets `statusFilter` (lines 221-283) with the same styling whether selected or not; no `aria-pressed`. | Treat the four cards as a segmented filter: selected style (border-primary + tint), `aria-pressed`, and drop the duplicate status `Select` (or keep it only on mobile). | From the second audit |
| 8 | Medium | **Error state is a single line of red text** (MEVT-05). `isError` renders `<p className="text-sm text-destructive">` with "You don't have permission to manage events" (403) or "Failed to load events" (lines 354-361); in development it prints raw `error.message`. | `StateDisplay variant="error"` with Retry; for 403 a lock state with the reason and a link back. | From the second audit |
| 9 | Low | **Empty state repeated five times, two identical CTAs** (MEVT-04). Four "0" stat cards, a toolbar for filtering nothing, an illustration "No events yet", a second "Create Event" button and "Showing 0 out of 0". | When `totalCount === 0` and no filter is active, hide stats, toolbar and pagination; show one onboarding empty state with a short "what organisers can do" list and one CTA. | From the second audit |
| 10 | Low | **Active nav item hidden behind the sidebar footer at 1440×900** (MEVT-06). The sidebar's scrollable section ends at y≈675; "Manage Events" (active, blue) is half hidden under the divider, with no scrollbar to show more ([DS-01](../shared/design-direction.md)). | Scroll the active item into view on mount; show a scroll shadow; consider [DS-10](../shared/app-shell.md) to shorten the nav. | From the second audit |
| 11 | Low | **Wizard step 1: preselected values look focused; Cancel styled as a link** (MEVT-07). "Event Cluster / Category = Maker" and "Event Type = Others" render as blue-bordered fields with blue text, like focused inputs; "Cancel" is a purple text link while "Next" is a pill. Escape closes the wizard immediately (confirmed with an empty form). | Neutral field styling, `variant="outline"` Cancel, confirm-on-close when the form is dirty. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 4 stats in a row; toolbar on one line; fine. |
| Tablet 768×1024 | Stats 2×2; toolbar fits (status, sort, search); sidebar shows locked company items for Company. No clipping. |
| Mobile 390×844 | Stats 2×2, filters stacked full width (3 rows); the empty state starts ~540px down (MEVT-04). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Status select trigger reads only "All"; search unlabeled | Automated | High | `aria-label`s |
| Stat filter buttons have no pressed state | Probe | Medium | `aria-pressed` + style |
| Error text not announced / no role | Lines 354-361 | Low | `role="alert"` via `StateDisplay` |
| Create Event white on brand blue | [DS-18](../shared/buttons-and-colour.md) | Medium | [DS-18](../shared/buttons-and-colour.md) |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Create Event | Six steps in a full-screen dialog | Page with the same six steps and Save draft |

**Drawn above:** Create Event; Collaboration Invites; Create Event: every field; Discard new event?.

## Table, modal, sheet or page?

**Poster cards** as today, paged, with a table view for comparing status and date. Create is a **full page wizard**, not a dialog: it has six steps. Invites open in a **sheet**.

## Data and images kept

Nothing is removed. Total, Published, Pending approval, Drafts; status, sort, search; event list with approval states; collaboration invites; six-step create form with template, scope, organiser, venue, images, registration and settings.

## Field check

43 of the 51 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Pending my approval; Sort events; Previous page; View event details; Cover image; Banner image; Clear selection.

## Components

- **Reuse as they are:** `StatCard`, `Tabs`, `Table`, `Badge`, `StepperHeader`, `StateDisplay`, `Pagination`

[Back to the index](../README.md)
