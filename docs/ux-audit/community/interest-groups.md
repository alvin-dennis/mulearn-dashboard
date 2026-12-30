# Interest Groups

| | |
|---|---|
| **Route** | `/dashboard/interest-groups` |
| **Score today** | 5/10 |
| **How it was checked** | browser: learner, then compared with the second audit you supplied |
| **Findings** | 3 high, 5 medium, 6 low |

Colourful but uninformative: a page of gradients with a name, a code and a button. People choose a group here, so the card should help them choose.

**What makes this page its own:** The same group tiles as mulearn.org: an icon for each craft, its cluster at the corner, and four clusters as pills.

## Existing UI

**Page**

![Existing: Interest Groups, page](../assets/existing/student_interest-groups.webp)

**Dark**

![Existing: Interest Groups, dark](../assets/existing/student_interest-groups.dark.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Interest Groups](../assets/proposed/community_interest-groups.light.webp)

### Dark theme

![Proposed, dark: Interest Groups](../assets/proposed/community_interest-groups.dark.webp)

Member counts are not on this page today, so the tiles don't show them.

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No match | No groups match your search | Try another word or cluster. | Clear search |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Gradient colours are random, so they suggest groupings that do not exist. | [`interest-group-card.tsx`](../../../src/features/interest-groups/components/interest-group-card.tsx); seen | Plain cards with the cluster badge. |
| 2 | High | No way to filter by cluster, though each card shows one. | [`interest-groups-grid.tsx:43`](../../../src/features/interest-groups/components/interest-groups-grid.tsx#L43) | Tabs: All, Coder, Maker, Creative, Manager. |
| 3 | Medium | A large letter tile repeats the first letter of the category, not the group. | Seen | Use the group's own icon through `Avatar`, with initials as fallback. |
| 4 | Medium | Names and codes are uneven: "Ui Ux", "Devops", "cm", "CIV". | Seen | Show as entered, but upper-case codes in the badge. |
| 5 | Low | About 5,800px long on a phone. | Measured at 390px | Compact cards, 24 per page. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 6 | High | **No way to join a group, and no sign of which groups you're in** (IG-01). Cards have no membership state or join action; the detail page has none either (see IG-D-01). The only join path is the profile's IG edit modal. The feature folder contains no join mutation (only "Join Meeting"). | Add a "Your groups" row at the top (from the profile's IG list) and a "Join"/"Joined ✓" toggle on each card and on the detail hero, using the same mutation as the profile IG modal (keep the max-IG limit message). | From the second audit |
| 7 | Medium | **Mobile cards are ~240px tall for three words each; 5.8k px of scrolling** (IG-02). `aspect-[8/5]` at full width ([`interest-group-card.tsx:30`](../../../src/features/interest-groups/components/interest-group-card.tsx#L30)) gives ~240px cards that contain a name, code and category, with ~150px of empty gradient. | On mobile use compact rows (icon, name, category, members, Join) ~64px tall, or a 2-column grid with `aspect-auto`. | The cited code is unchanged |
| 8 | Medium | **Cards carry no useful information (no description, member count, activity)** (IG-03). Only name, code, category. The detail API has members/about, and the list could show at least a one-line summary and member count. | Add a 2-line description, "N members", and the next office hour if available; drop the decorative watermark. | From the second audit |
| 9 | Medium | **Cards are buttons that navigate (no link semantics) and contain a heading** (IG-07). `<button onClick={() => router.push(...)}>` wrapping an `h3` and a fake "View Group ↗" pill ([`interest-group-card.tsx:27-84`](../../../src/features/interest-groups/components/interest-group-card.tsx#L27)). This is keyboard-operable (an improvement over the [DS-17](../shared/app-shell.md) pattern) but still can't be opened in a new tab, has no prefetch, and a heading inside a button is invalid content. The ↗ icon suggests an external link. | `<Link>` as the card root (or stretched link on the title), `ArrowRight` instead of `ArrowUpRight`. | The cited code is unchanged |
| 10 | Low | **The letter monogram appears twice and reads as part of the category ("C CREATIVE")** (IG-04). `firstLetter` of the *name* is used both as an 8rem watermark and, when there is no icon, in the 32px chip directly before the *category* text ([`interest-group-card.tsx:23,`](../../../src/features/interest-groups/components/interest-group-card.tsx#L23)). | Use the IG icon or a category icon; remove the watermark letter. | The cited code is unchanged |
| 11 | Low | **Template look: pastel gradients by index, glass bars, decorative watermark** (IG-05). Gradients are assigned by position, not meaning ("gradient variations", grid line 6); glassmorphic bar, `hover:-translate-y-1.5` + `shadow-2xl`. | Neutral card surface; if colour is used, map it to category (Coder/Creative/Maker/Manager) and show a legend. | From the second audit |
| 12 | Low | **Inconsistent casing of codes and names ("cm", "dop", "qt", "genai", "Sport", "Ui Ux")** (IG-06). Codes are rendered as stored; most are uppercase, some lowercase or title-case; names like "Ui Ux", "Devops", "Internet Of Things (IOT) And Robotics". | `uppercase` on the code chip; ask content owners to fix display names (UI/UX, DevOps). | From the second audit |
| 13 | Low | **Search matches names only; no category filter** (IG-08). `group.name.toLowerCase().includes(...)` ([`interest-groups-grid.tsx:29-34`](../../../src/features/interest-groups/components/interest-groups-grid.tsx#L29)); typing "DS", "coder" or "AI/ML" finds nothing useful. | Match name, code and category; add category chips (All / Coder / Creative / Maker / Manager). | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 14 | Low | **On load failure the error banner and the empty state show together** (IG-B1). Red "Failed to load interest groups" banner ([`interest-groups-client.tsx:29-38`](../../../src/features/interest-groups/components/interest-groups-client.tsx#L29)) *and* the grid's "no results / Check back later for new groups" `StateDisplay` (grid lines 60-68, `groups=[]`). No retry button. | Only an error state with Retry. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 4 columns; fine. |
| Tablet 768×1024 | [DS-16](../shared/app-shell.md) sidebar; 2 columns; 2,352px tall. |
| Mobile 390×844 | 1 column of ~240px cards; 5,838px tall (IG-02). | desktop · tablet · mobile · anon.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Button with heading inside; long concatenated accessible name ("Civil CIV C CREATIVE View Group") | Source 27-84 | Medium | Link root, `aria-label="{name} interest group"` or stretched title link |
| Category label 11px muted on translucent glass | Source line 73 | Medium | ≥ 12px, solid background ([DS-04](../shared/design-direction.md)) |
| Hover lift / scale with `motion-reduce` guard on card only; gradient hero `scale-105` | Source 30-35 | Low | Fine; keep guard everywhere ([DS-02](../shared/design-direction.md)) |
| Search is provided by `SearchInput`; verify it has a label | Not flagged by automated check | Low | — |

## Table, modal, sheet or page?

**Cards**, grouped by the four clusters. No dialog.

## Data and images kept

Nothing is removed. Search, name, code, category and View Group for every group.

## Field check

5 of the 6 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Discover Interest Groups.

## Components

- **Reuse as they are:** `PageHeader`, `Tabs`, `Card`, `Badge`, `Button`, `StateDisplay`

[Back to the index](../README.md)
