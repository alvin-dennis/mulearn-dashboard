# Events

| | |
|---|---|
| **Route** | `/dashboard/events` |
| **Score today** | 5/10 |
| **How it was checked** | browser: learner, then compared with the second audit you supplied |
| **Findings** | 3 high, 6 medium, 4 low |

One poster card on a big empty page. Text sits over the artwork and washes out in dark mode.

**What makes this page its own:** Posters do the talking: the featured carousel shows each one whole, then a wall of 4:5 posters with readable text below instead of on top of the art.

## Existing UI

**Page**

![Existing: Events, page](../assets/existing/student_events.webp)

**Dark**

![Existing: Events, dark](../assets/existing/student_events.dark.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Events](../assets/proposed/events_list.light.webp)

### Dark theme

![Proposed, dark: Events](../assets/proposed/events_list.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No match | No events match these filters | Try another cluster or type. | Clear filters |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Title, date and host sit on the cover image; in dark mode the overlay turns white. | Seen; tags measured 2.14 and 1.86 | Text below the image on the card surface. |
| 2 | Medium | "I'm Going · 0" appears on hover only and saves with one click. | Seen; it sent a request as soon as it was clicked | Always visible, as a toggle. |
| 3 | Medium | Filters say "All" and "All Types". | Seen. Also in the second audit (EVT-03) | "Status: All", "Type: All". |
| 4 | Low | The page header and padding differ from other pages. | Seen | `PageHeader`. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | High | **Tablet: filter dropdowns run off-screen** (EVT-01). Filters switch to a row at `md` (events-filters.tsx:99, 110) — exactly where the 240px sidebar is still open ([DS-16](../shared/app-shell.md)). The toolbar's right edge is at x=1188 on a 768px viewport. | Switch the row layout at `lg`, or wrap (`flex-wrap`) with the search taking a full row. | From the second audit |
| 6 | Medium | **Every card's main control is called "View event details"** (EVT-02). The overlay button has a fixed label (event-card.tsx:169) and uses `router.push` instead of a link. | `<Link href={/dashboard/events/${id}} aria-label={`${title}, ${date}`}>` as the stretched overlay. | From the second audit |
| 7 | Medium | **"I'm Going · 0" — unclear wording, weak contrast on images** (EVT-04). The interest toggle is an outline button (`variant="outline"`) with brand-blue text over the card's dark/purple image scrim (interest-button.tsx:37-52); its label switches between "I'm Going · 0" and "Going · 0" (:51), so the same word means both the action and the count. No `aria-pressed`. | Rename to "Interested" with a heart toggle (`aria-pressed`), show the count as "12 interested" separately, and use a solid white-on-scrim style on image cards. | From the second audit |
| 8 | Medium | **Text over cover images relies on the image being dark** (EVT-05). Date (11px), title, organiser and venue are white text on the image with a `from-foreground/90` gradient (event-card.tsx:183, 212-222). In dark mode `foreground` is near-white, so the scrim becomes a light wash and the text flips to dark. | Put the text block below the image on a solid `bg-card` (image 16:9 on top), or use a fixed `black/80` scrim independent of theme; date ≥12px. | From the second audit |
| 9 | Low | **Header and spacing: ad-hoc header, empty gap, mobile padding mismatch** (EVT-06). The sticky header is a bare h1 + border (events-client.tsx:192-196) with ~50px of empty space below it (empty carousel slot, :198-201). On mobile the filters get `px-4` (:203) but the grid does not, so filters are indented 16px more than the cards. | `PageHeader title="Events" description="Hackathons, workshops and meetups across μLearn"`; render the carousel wrapper only when there are featured events; same horizontal padding for filters and grid. | From the second audit |
| 10 | Low | **Filters and sort are not in the URL; karma lock is unexplained** (EVT-07). Search/cluster/type/sort/page are `useState` only (events-client.tsx:31-36), unlike Projects and Search. Events with `min_karma` show a lock icon and a bare number (event-card.tsx:245-250). | Sync to query params; label the lock "500 karma required" with a tooltip. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 11 | High | **Cluster and type filters only filter the current page of 12** (EVT-B1). The request only sends search/status/sort/page (events-client.tsx:93-99); cluster and type are applied with `Array.filter` to the 12 events already loaded (:105-124). Maker events on page 2+ are invisible on page 1, and pages can be empty while "Next" is still offered. | All Maker events, paged. | From the second audit |
| 12 | Medium | **The chosen sort is overridden by a hidden cluster/type order** (EVT-B2). After the server sorts, the client re-sorts by cluster order, then event-type order, then start date **descending** (:127-154), so the user's sort only applies within a cluster/type bucket. | Events in the chosen order. | From the second audit |
| 13 | Low | **"Showing X out of N" mixes filtered and unfiltered counts** (EVT-B3). `currentCount` is the client-filtered length but `N` is the server's unfiltered total (:237-244). | Consistent counts. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | One card in a 4-column grid; large empty area; gap under header. |
| Tablet 768×1024 | Filters clipped (EVT-01, [DS-16](../shared/app-shell.md)). |
| Mobile 390×844 | Filters stack full-width (good); card 4:5 image ≈ 450px tall; padding mismatch (EVT-06). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Search input unlabeled | Automated `unlabeled: Search events...` ([DS-21](../shared/tables.md)) | Medium | `aria-label="Search events"`. |
| Identical card button names | EVT-02 | Medium | Include title in the name. |
| Interest toggle has no `aria-pressed` | interest-button.tsx:37 | Low | Add it. |
| 11px date over images | event-card.tsx:213 | Low | ≥12px, solid background. |
| Hover lift `hover:-translate-y-1` without motion-reduce | event-card.tsx:163 ([DS-02](../shared/design-direction.md)) | Low | `motion-safe:`. |

## Modals and sheets

**Drawn above:** Trek and Talk: details behind a card.

## Table, modal, sheet or page?

**Cards** with the cover on top and the text below, paged. No table, no dialog.

## Data and images kept

Nothing is removed. Search, status, type, sort; per event: cover, type, category, date, title, organiser, place, I'm Going count.

## Field check

10 of the 16 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Featured events carousel; Previous slide; Next slide; Previous page; Next page; View event details.

## Components

- **Reuse as they are:** `PageHeader`, `Card`, `Badge`, `Select`, `Button`, `StateDisplay`

[Back to the index](../README.md)
