# Not found, error and loading pages

| | |
|---|---|
| **Applies to** | unknown addresses and crashes |
| **Score today** | 6/10 |
| **How it was checked** | browser: signed out and learner, then compared with the second audit you supplied |
| **Findings** | 1 high, 2 medium, 1 low |

The 404 page has charm and a way home. Crash pages need work.

**Keep:** The moon illustration and "Looks like you wandered off the path."

**What makes this page its own:** The wandering student is saved for real dead ends. Crashes and missing access get plain, useful messages.

## Existing UI

**Not found**

![Existing: Not found, error and loading pages, not found](../assets/existing/public_no-such-page.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Not found, error and loading pages](../assets/proposed/shared_error-pages.light.webp)

### Dark theme

![Proposed, dark: Not found, error and loading pages](../assets/proposed/shared_error-pages.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Opening a page without permission sends people to Home with only a short toast ("You don't have permission to access that page"). | Seen; [`route-access.ts`](../../../src/lib/auth/route-access.ts) | Show "You don't have access to this page", with who to ask. |
| 2 | Medium | "Section Failed to Load" blames a temporary issue even when retrying can never work. | Seen on the interest group crash | After one failed retry, offer a way back and a way to report it. |
| 3 | Medium | The 404 inside the dashboard drops the sidebar. | Seen | Keep the shell. |
| 4 | Low | The 404 title is not an h1. | Measured | Make it one. |

## Screen sizes

The content is a single centred column that scales down cleanly. The illustration is `max-width`-bound. No issues found.

## Data and images kept

Nothing is removed. 404 illustration and text, Go Home, crash title and Retry.

## Components

- **Reuse as they are:** `StateDisplay`, `Button`
- **New shared component:** `AccessNotice` (see the [component guide](component-guide.md))

[Back to the index](../README.md)
