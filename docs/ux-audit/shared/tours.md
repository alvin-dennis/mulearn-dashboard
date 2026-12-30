# What's New and guided tours

| | |
|---|---|
| **Applies to** | first sign-in, then most pages |
| **Score today** | 3/10 |
| **How it was checked** | browser: all four personas |
| **Findings** | 2 high, 2 medium, 1 low |

The first thing a new member meets is a release note about round profile photos, then a 16-step tour. Both sit on top of the one page that should help them start.

**What makes this page its own:** One small path with the lightbulb character instead of three pop-ups on the first visit.

## Existing UI

**Whats new**

![Existing: What's New and guided tours, whats new](../assets/existing/student__first-login-1.webp)

**Tour**

![Existing: What's New and guided tours, tour](../assets/existing/student__first-login-2.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: What's New and guided tours](../assets/proposed/shared_tours.light.webp)

### Dark theme

![Proposed, dark: What's New and guided tours](../assets/proposed/shared_tours.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | What's New opens for a brand-new account that has no "old" to compare with. | Seen | Never show it in the first 7 days; use a dot on the avatar menu instead. |
| 2 | High | The tour has 16 steps for learners and enablers and 14 for companies, and most just name menu items. | Seen: "Step 1 of 16" | Replace it with a three-item checklist on Home. |
| 3 | Medium | More tours start on individual pages. | Seen during the crawl | One small "?" per page, started by the user. |
| 4 | Low | The tour uses a different font from the rest of the app. | Seen | Inherit the app font. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | Medium | **Interruptive first-visit tours and release notes** (DS-20). Release notes are shown to brand-new accounts; dismissal is stored in cookies (`mulearn-whats-new`, `mulearn-tour`), so it returns on every new browser; tour buttons show no focus ring (HOME-B1); the tour blocks every click until skipped. | See [Company home](../company/overview.md) HOME-10: no What's new for new accounts, a short home tour, per-page hints inside empty states, dismissal stored on the user. | Applies to many pages |

## Data and images kept

Nothing is removed. The release notes and all tour steps stay available from the menu.

## Components

- **Reuse as they are:** `Card`, `Checkbox`, `Dialog`, `Button`

[Back to the index](../README.md)
