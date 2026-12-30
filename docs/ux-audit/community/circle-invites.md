# My invitations

| | |
|---|---|
| **Route** | `/dashboard/learning-circle/invites` |
| **Score today** | 7/10 |
| **How it was checked** | browser: learner, then compared with the second audit you supplied |
| **Findings** | 1 high, 3 medium, 3 low |

Clear and calm. Only the empty state needs a next step.

**What makes this page its own:** Each invitation shows who asked you and who is already in, so saying yes is easy.

## Existing UI

**Page**

![Existing: My invitations, page](../assets/existing/student_learning-circle_invites.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: My invitations](../assets/proposed/community_circle-invites.light.webp)

### Dark theme

![Proposed, dark: My invitations](../assets/proposed/community_circle-invites.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No pending invitations | When someone invites you, it shows up here. | Browse circles |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | The empty state has no action. | Seen. Also in the second audit (LC-INVS-03) | Browse circles. |
| 2 | Low | The large grey panel on this page has a different style from other empty states. | Seen | `StateDisplay` as it is. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | High | **Accept / Reject are 32px icon-only buttons that act immediately, with no circle details** (LC-INVS-02). ✓ and ✕ buttons `h-8 w-8` with only `title` ("Accept"/"Reject"), no `aria-label` including the circle, no confirmation; the row isn't a link to the circle ([`pending-invites.tsx:146-176`](../../../src/features/learning-circle/components/pending-invites.tsx#L146)). Colour (green/red) carries meaning. | Text buttons "Accept" / "Decline" (≥ 40px), `aria-label="Accept invitation to {circle}"`, row title links to the circle detail, toast with Undo on decline. | The cited code is unchanged |
| 4 | Medium | **Orphan page: no navigation entry, and its only link is hidden for many users** (LC-INVS-01). Not in the sidebar; reachable only via "Invites (n)" on `/dashboard/learning-circle`, which disappears when the user has no college ([`learning-circle-header.tsx:57-76`](../../../src/app/%28dashboard%29/dashboard/learning-circle/learning-circle-header.tsx#L57)). | Always show "Invites (n)" (badge when n > 0); consider an "Invitations" tab on the Learning Circles page. | The cited code is unchanged |
| 5 | Low | **Row copy and type: "Learning Circle - name", 11px meta, raw locale date** (LC-INVS-04). Title "Learning Circle - {name}" with a hyphen prefix (114-121); inviter/date at `text-[11px]` (122); `toLocaleDateString()` without format (133). | Title = circle name; meta "Invited by X · 2 days ago" at 13px; add IG and college. | From the second audit |
| 6 | Low | **Back link style differs from sibling pages** (LC-INVS-05). Outlined pill "‹ Back to Circles" here; text "‹ Back" on circle detail; pill "← Back to Circle" on meeting; ghost "← Back to Interest Groups" on IG detail. | One shared `BackLink` component (ghost, arrow, "← {parent name}"). | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 7 | Medium | **Failed invite request renders as "No Pending Invitations"** (LC-INVS-B1). `PendingInvites` only checks `isLoading` (lines 28-37) and then shows the empty state ([DS-19](../shared/states.md)). | Error state with Retry. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Empty panel spans full width; fine. |
| Tablet 768×1024 | [DS-16](../shared/app-shell.md); fine. |
| Mobile 390×844 | Fine; rows (not seen) put two 32px icon buttons at the right edge — small targets ([DS-09](../shared/forms.md)). | desktop · tablet · mobile · mentor.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Icon-only Accept/Reject named only by `title` | Source 146-176 | High | `aria-label` with circle name / visible text |
| Meaning by colour (green ✓ / red ✕) | Source | Medium | Text labels |
| 32px targets | Source; [DS-09](../shared/forms.md) | Medium | ≥ 40–44px |
| Row slide-up animation without reduced-motion guard | `lc-slide-up` + `animationDelay` (106-107); [DS-02](../shared/design-direction.md) | Low | `motion-safe:` |

## Table, modal, sheet or page?

**Cards** with two actions each, paged. No dialog.

## Data and images kept

Nothing is removed. Back link, title, invitation cards with accept and reject.

## Field check

6 of the 6 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `Card`, `Button`, `StateDisplay`

[Back to the index](../README.md)
