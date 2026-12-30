# Manage one event

| | |
|---|---|
| **Route** | `/dashboard/manage-events/[id]` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 4 high, 5 medium, 2 low |

A capable control page that mixes editing, access, featured status and history in one scroll.

**What makes this page its own:** The approval path sits on top with the current stop lit; everything you can edit is below it.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Manage one event, laptop](../assets/existing/code_events_manage-detail.webp)

**Phone**

![Existing: Manage one event, phone](../assets/existing/code_events_manage-detail-phone.webp)

**Tab: history**

![Existing: Manage one event, tab: history](../assets/existing/code_events_manage-detail.tab-history.webp)

**Dialog: Event Location**

![Existing: Manage one event, dialog: event location](../assets/existing/code_events_manage-detail.modal-open-large-map.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Manage one event](../assets/proposed/events_manage-detail.light.webp)

### Dark theme

![Proposed, dark: Manage one event](../assets/proposed/events_manage-detail.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Analytics before the event | Numbers arrive after the event | RSVPs are counted now; attendance after it ends. | none |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | "This action will cancel the event." does not name it or say who hears about it. | [`manage-event-detail-view.tsx:591`](../../../src/features/events/components/manage-event-detail-view.tsx#L591) | "Cancel Game Jam? 24 people registered." |
| 2 | Medium | Two separate Save and Discard pairs on one page. | [`manage-event-detail-view.tsx:368`](../../../src/features/events/components/manage-event-detail-view.tsx#L368) | One pair, fixed at the bottom when something changed. |
| 3 | Medium | "People Access" and "Panels" are vague headings. | [`manage-event-detail-view.tsx:384`](../../../src/features/events/components/manage-event-detail-view.tsx#L384) | "Who can edit" and "Links". |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **Analytics, publishing and edit history are unreachable at 640–1023px** (MEVT-D-01). The side column is `hidden … lg:block` (line 453). The only other route to the same panels is the "Panels" button in the mobile bottom bar, which is `sm:hidden` (line 497), and the `SheetContent` itself is `sm:hidden` (line 539). The top bar shown from `sm` up (line 342) has Collaborators / Edit / Cancel Event but no Panels button. | Show the side column below the content from `sm` to `lg` (`sm:block lg:col-span-1`), or show the Panels button in the top bar for `<lg` and drop `sm:hidden` from the sheet. | From the second audit |
| 5 | High | **Mobile bottom bar stacks four or five full-width buttons over the content** (MEVT-D-02). Fixed bar with `grid-cols-1` containing Edit, People, Panels, Cancel (and Save + Discard while editing) (lines 497-535) ≈ 4×36px + gaps + padding ≈ 200–250px of a 844px screen, while the page reserves only `pb-24` (96px, line 334). | One primary action (Edit / Save) plus an overflow "More" menu (People, Panels, Cancel event) in a single 56px row; reserve matching bottom padding (`pb-[calc(56px+env(safe-area-inset-bottom))]`). | From the second audit |
| 6 | Medium | **"Cancel" vs "Cancel Event": ambiguous destructive label, delete icon, thin confirmation** (MEVT-D-03). Desktop says "Cancel Event" with a `Trash2` icon (lines 354-359); mobile says just "Cancel" (lines 527-532) right under Edit — it reads like "dismiss". The confirm says only "This action will cancel the event." (line 591) and the mutation is `deleteEvent` (line 593). | Label "Cancel event" everywhere, use `CalendarX` (not trash) unless it deletes; confirm copy: "Cancel 'Rust Meetup'? Registered attendees will be notified. This can't be undone." with a destructive confirm button labelled "Cancel event". | From the second audit |
| 7 | Medium | **Error and loading states are minimal** (MEVT-D-04). Loading = one `Skeleton h-48` (line 231); error = one line of red text "Failed to load event" (lines 234-241), with no Back, no Retry and no distinction between 404, 403 (not an owner) and network errors. | Skeleton mirroring the layout; `StateDisplay` with "Back to Manage Events" and Retry; specific 403/404 copy. | From the second audit |
| 8 | Medium | **"Feature on homepage" switch is not labelled** (MEVT-D-05). `<Switch>` sits next to `<p>Toggle featured visibility</p>` with no `id`/`htmlFor`/`aria-label` (lines 293-303). | `<Label htmlFor="feature-switch">Feature on homepage</Label>` + `id` on the Switch; status text ("Featured" / "Not featured"). | From the second audit |
| 9 | Low | **Same panel, three names** (MEVT-D-06). Button "Collaborators"/"Hide Collaborators" (line 349), panel title "People Access" (line 381-383) with tabs "Co-owners \| Collaborators", mobile button "People"/"Hide People" (line 522). | Call it "People" everywhere (button and panel), tabs "Co-owners" / "Collaborators". | From the second audit |
| 10 | Low | **Destructive button colour token** (MEVT-D-07). "Cancel Event" uses `variant="destructive"` ([DS-06](../shared/buttons-and-colour.md): undefined text token). | Fix [DS-06](../shared/buttons-and-colour.md). | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 11 | High | **Publishing / analytics panels inaccessible on tablet** (MEVT-D-B1). Side column hidden (`hidden lg:block`, line 453); Panels trigger and sheet both `sm:hidden` (lines 497, 539). No route to those features. (Same root cause as MEVT-D-01.) | Access to Publishing, Feature toggle, Analytics and Edit History. | From the second audit |

## Screen sizes

| Viewport | Findings (source) |
|---|---|
| Desktop ≥1024 | Content + sticky side column; top-bar actions. Expected to work. |
| Tablet 640–1023 | Top-bar actions only; side panels unreachable (MEVT-D-01). |
| Mobile <640 | Top actions hidden; tall fixed bottom bar (MEVT-D-02); panels in a bottom sheet. |

Recommendation: one breakpoint rule — side column stacks below content under `lg`; a single compact action bar under `sm`.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Unlabelled Feature switch | Lines 293-303 | Medium | `Label`/`aria-label` |
| Error text has no `role="alert"`, no recovery | Lines 234-241 | Medium | `StateDisplay` |
| Possible missing page `h1` in content-only layout | event-hero-banner.tsx:95 | Needs further verification | Ensure one h1 (event title) |
| `text-[10px]` history labels | Line 82 | Low | [DS-04](../shared/design-direction.md) |
| Fixed bottom bar may cover focused elements (WCAG 2.4.11 Focus Not Obscured) | Lines 497-535 | Medium | Smaller bar + `scroll-padding-bottom` |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Discard unsaved changes? | Clear wording | Keep |
| Collaborator invites | Sheet | Keep |

**Drawn above:** Reject this event?; Cancel "Figma to Code Workshop"?; Remove co-owner?; Event location.

## Table, modal, sheet or page?

Page with **tabs** (Details, People, Analytics, Activity). Collaborators stay in a **sheet**. Approve, reject and cancel use dialogs.

## Data and images kept

Nothing is removed. Event fields, featured switch, co-owners, collaborators, panels, RSVPs, attended, attendance rate, repeat attendees, edit history, approve, reject, Save, Discard, Cancel event.

## Field check

63 of the 79 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Event Management; Collaborators; Toggle featured visibility; Date & Time; Featured event; Clear selection; Platform; Featured; Virtual session link; Happening Now; Need more karma; Upcoming; About This Event; Expanded event location map; Remove collaborator; Refreshing co-owners.

## Components

- **Reuse as they are:** `Tabs`, `Card`, `Switch`, `Sheet`, `ConfirmDialog`, `Badge`, `EventVenueSection`, `ExpandableMapDialog`

[Back to the index](../README.md)
