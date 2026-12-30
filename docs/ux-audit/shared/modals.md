# Dialogs and confirmations

| | |
|---|---|
| **Applies to** | about 110 dialog and sheet files |
| **Score today** | 5/10 |
| **How it was checked** | browser: 30+ opened as learner, mentor, enabler and company; the rest from code |
| **Findings** | 4 high, 3 medium, 1 low |

Dialogs close with Escape, trap focus and fit a phone without sideways scrolling. Their content is what needs work.

**Keep:** Escape works (checked on Edit Profile, Share, Account Settings and nine company dialogs). Cancel has focus first on destructive confirms.

**What makes this page its own:** Every confirmation names the thing and says what will happen to it.

## Existing UI

This is a pattern used across many pages. The page docs hold the screenshots.

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Dialogs and confirmations](../assets/proposed/shared_modals.light.webp)

### Dark theme

![Proposed, dark: Dialogs and confirmations](../assets/proposed/shared_modals.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | The confirm dialog defaults to a red trash can, so "Logout" and "Deactivate company" both look like deleting. | components/ui confirm dialog; seen | Require an intent: neutral, warning or delete. |
| 2 | High | Admin deletes do not name the item: "Are you sure you want to delete this user?" | [`manage-user-page.tsx:142`](../../../src/features/manage-users/components/manage-user-page.tsx#L142) | "Delete Asha K? This removes their karma and circles." |
| 3 | High | Forms open even when the person cannot submit them. | Seen on Submit Task, New Session and Request a Session | Explain at the button, or replace the form with the one step that unblocks it. |
| 4 | Medium | Three places use the browser's own confirm box. | [`profile-header.tsx:129`](../../../src/features/profile/components/profile-header.tsx#L129) | Use the shared dialog. |
| 5 | Medium | Long create forms are packed into small dialogs. | Seen on New Opportunity and Submit Task | More than six fields gets a page or a side sheet. |
| 6 | Medium | The close target is 16px. | Measured | 40px target. |
| 7 | Low | Selects shrink to their text, leaving ragged forms. | Seen in five dialogs | Full width by default. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 8 | High | **One-click mutations on icon buttons with identical names** (DS-30). Joining or rejecting happens on a mis-tap with no confirm or undo. Screen-reader users hear "Join circle, Join circle, Join circle…". Disabled icon buttons show no tooltip, so there's no reason given. | `aria-label` including the item ("Join React Kochi circle", "Accept invite from …"). Use text buttons for joins and accept/reject on cards. Add an undo toast for reversible actions and a `ConfirmDialog` for irreversible ones. Never nest buttons in links. | Applies to many pages |

## Components

- **Reuse as they are:** `Dialog`, `ConfirmDialog` with its existing `variant` prop, `Sheet`

[Back to the index](../README.md)
