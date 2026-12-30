# Weekly Twitches

| | |
|---|---|
| **Route** | `/dashboard/weekly-twitches` |
| **Score today** | 5/10 |
| **How it was checked** | browser: learner, then compared with the second audit you supplied |
| **Findings** | 2 high, 4 medium, 3 low |

Works, but the names only make sense to insiders and the page never says what they are.

**What makes this page its own:** Four programme tiles say in one line what each show is, before you pick one.

## Existing UI

**Page**

![Existing: Weekly Twitches, page](../assets/existing/student_weekly-twitches.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Weekly Twitches](../assets/proposed/learner_weekly-twitches.light.webp)

### Dark theme

![Proposed, dark: Weekly Twitches](../assets/proposed/learner_weekly-twitches.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No sessions scheduled yet | New sessions are listed here with their date and join link. | See upcoming events |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | "Office Hours, Salt Mango Tree, Inspiration Station Radio, Grab Your Superpowers" are never explained. | Seen. Also in the second audit (WT-01) | One sentence under the active tab. |
| 2 | Medium | "Sort by" shows no current value. | Seen | "Sort: Newest". |
| 3 | Medium | On a phone the search field shrinks to "Search sessi". | Seen at 390px | Search takes the full row. |
| 4 | Low | The heading "Weekly Twitches" and the content "Office Hours" do not connect. | Seen | "Weekly live programmes" as the description. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | High | **Tablet: tab list overflows ("Grab Your S…")** (WT-02). The `TabsList` shows from `sm` (640px) (:68) with four long labels; with the sidebar open ([DS-16](../shared/app-shell.md)) it extends past the viewport (automated `wide`: tab button r=862). | Use the mobile `Select` up to `lg`, or let the tab list scroll with visible fade edges. | From the second audit |
| 6 | Medium | **Mobile: search box squeezed to "Search sessi"** (WT-03). The toolbar row is `flex flex-1 gap-2` without wrapping (office-hours-cards.tsx:52; same in gys-cards.tsx:52) so search, status and sort share 358px. Campus content cards use `flex-wrap` (campus-content-cards.tsx:70) — inconsistent. | `flex-wrap` with search `basis-full` on mobile, like campus-content-cards. | From the second audit |
| 7 | Medium | **All four tabs are empty with a generic message and a toolbar for nothing** (WT-04). Every tab shows the illustration + "No sessions found / No episodes found — There are currently no … listed here." while search/status/zone/sort remain visible. | Hide filters when the list is empty and unfiltered; explain the programme and link to where announcements happen ("New sessions are announced on Discord every Monday"). | From the second audit |
| 8 | Low | **Active tab is not linkable; vocabulary differs per tab** (WT-05). Switching tabs leaves the URL at `/dashboard/weekly-twitches` (viewer.tsx:30). Placeholders say "Search sessions…" on two tabs and "Search episodes…" on the others; only SMT/ISR have "All zones". | `?tab=` param; keep the toolbar shape identical across tabs (disable zone where not applicable). | From the second audit |
| 9 | Low | **Header is ad hoc** (WT-06). Hand-written h1/p (viewer.tsx:34-40) instead of `PageHeader` ([DS-03](../shared/design-direction.md)). | `PageHeader`. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Tabs stretch full width; fine. |
| Tablet 768×1024 | Tab list clipped (WT-02, [DS-16](../shared/app-shell.md)). |
| Mobile 390×844 | Select replaces tabs (good); toolbar squeezed (WT-03). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Search unlabeled | Automated `unlabeled: Search sessions...` | Medium | `aria-label`. |
| Status/Sort selects labelled only by placeholder ("Sort by") | office-hours-cards.tsx:70, 86 | Low | `aria-label` on triggers. |
| Mobile programme `Select` has no label | viewer.tsx:48 | Low | `aria-label="Programme"`. |
| Real `Tabs` with roles — good | viewer.tsx:62-97 | — | Keep. |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Session, campus topic and performer details | Dialogs per programme | Keep; add date, time and Join at the top |

**Drawn above:** Ask a product designer; How we ran a 300-person hackathon.

## Table, modal, sheet or page?

Programme tiles work as **tabs**; sessions are **cards with their cover**; details open in a **dialog** since the content is short.

## Data and images kept

Nothing is removed. Four programmes, search, status filter, sort, sessions.

## Field check

24 of the 28 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** All statuses; Date (Soonest first); Time (Earliest first); Meeting Link.

## Components

- **Reuse as they are:** `Tabs`, `Select`, `Card`, `Badge`, `Dialog`, `StateDisplay`
- **New shared component:** `ProgramTabs` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
