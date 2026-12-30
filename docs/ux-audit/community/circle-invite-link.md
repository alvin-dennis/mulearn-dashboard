# Invite link

| | |
|---|---|
| **Route** | `/dashboard/learning-circle/invite/[link_id]` |
| **Score today** | 6/10 |
| **How it was checked** | browser: learner, with an invalid link; valid link from code, then compared with the second audit you supplied |
| **Findings** | 2 high, 3 medium, 4 low |

The invalid state is clear. It is styled as a failure with a black button found nowhere else.

**What makes this page its own:** One card with the people you'd be joining; nothing competes with the answer.

## Existing UI

**Invalid**

![Existing: Invite link, invalid](../assets/existing/student_learning-circle_invite_not-a-real-link.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Invite link](../assets/proposed/community_circle-invite-link.light.webp)

### Dark theme

![Proposed, dark: Invite link](../assets/proposed/community_circle-invite-link.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Expired link | This link no longer works | It may have expired or been replaced. Ask the circle's lead for a new one. | Browse Circles |
| Accepted | You're in | Say hello at the next meeting. | Go to Circles |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | It says the link is dead but not what to do. | [`invite-link-view.tsx:47`](../../../src/features/learning-circle/components/invite-link-view.tsx#L47) | "Ask the circle's lead for a new link." |
| 2 | Low | Red cross and black button. | Seen | `StateDisplay` with the primary button. |
| 3 | Low | "Response Submitted!" does not say which response. | [`invite-link-view.tsx:74`](../../../src/features/learning-circle/components/invite-link-view.tsx#L74) | "You joined web tert." |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **~10 seconds of blank spinner before an invalid link is reported** (LC-INV-01). The status endpoint returns 500 for an unknown link; the global QueryClient retries non-4xx errors 3 times with backoff ([`providers.tsx:19-33`](../../../src/app/providers.tsx#L19)), and the view shows only a spinner meanwhile ([`invite-link-view.tsx:32-38`](../../../src/features/learning-circle/components/invite-link-view.tsx#L32)). | `retry: false` (or 1) for this query; skeleton of the invite card with "Checking your invitation…" text; ask backend to return 404 for unknown links. | The cited code is unchanged |
| 5 | Medium | **Invalid state: no heading, one generic exit, can't tell why** (LC-INV-02). Title is a `<p>` (lines 46-48); "Invalid or Expired" covers invalid, expired, already used, server error and network failure (`isError \|\| !invite`, line 40). | `h1`; distinguish "This invite has expired — ask {inviter} for a new link" vs "Something went wrong — Retry"; second action "My invitations" (`/dashboard/learning-circle/invites`). | From the second audit |
| 6 | Medium | **Valid invite: equal-weight Decline/Accept, low-contrast Accept, celebratory "success" after Decline** (LC-INV-03). Decline (red tint) and Accept (white text on `bg-success` #4caf50, ~2.8:1) are side by side at equal size (152-179). After *either* action the page shows a green party-popper "Response Submitted! You're all set" + "Go to Circles" (62-85), not the circle that was joined. | Accept as primary `Button`, Decline as ghost; after Accept redirect to `/dashboard/learning-circle/{id}` with toast "You joined X"; after Decline show neutral "Invitation declined" + "Browse circles". | From the second audit |
| 7 | Low | **Off-system styling: black pill CTA, inline font override, gradient header with blobs** (LC-INV-04). "Browse Circles" is a black `rounded-full` link (lines 52-57); the valid card sets `fontFamily` inline (100) and uses decorative blurred circles (106-107). | Use `Button`/`StateDisplay`; remove inline font. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 8 | High | **Unknown invite link triggers three retries (≈10 s spinner)** (LC-INV-B1). Spinner for 10.4 s (500 → retries), then the invalid state. spinner, final. | Invalid-link message within ~1 s. | From the second audit |
| 9 | Low | **Declining shows a success celebration** (LC-INV-B2). "Response Submitted! You're all set" with a party popper (lines 62-85 render for any successful response). | Neutral "Invitation declined". | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Spinner then centred invalid state; fine layout. |
| Tablet 768×1024 | Same; [DS-16](../shared/app-shell.md). |
| Mobile 390×844 | Same; valid card is `max-w-md` and should fit (not seen). | desktop · tablet · mobile · invalid state.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| No `h1` in any state (valid card uses `h2`) | Automated `h1: 0`; source 46, 113 | Medium | `h1` per state |
| Spinner has no text / `role=status` | Source 32-38 | Medium | Live-region text |
| Accept: white on #4caf50 ≈ 2.8:1 | Source 166-168; [DS-05](../shared/buttons-and-colour.md) | Medium | Darker success token |
| 13px body, 10px initial avatar | Source 49, 140 | Low | [DS-04](../shared/design-direction.md) |

## Table, modal, sheet or page?

Single centred **card**. No dialog.

## Data and images kept

Nothing is removed. Invitation details, accept, decline, response message, invalid message.

## Field check

0 of the 5 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Circle Invitation; Invalid or Expired Link; Response Submitted!; You're all set; Invited by.

## Components

- **Reuse as they are:** `StateDisplay`, `Card`, `Button`

[Back to the index](../README.md)
