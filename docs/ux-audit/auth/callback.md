# Google sign-in return

| | |
|---|---|
| **Route** | `/callback` |
| **Score today** | 3/10 |
| **How it was checked** | browser: signed out, opened without a code, then compared with the second audit you supplied |
| **Findings** | 1 critical, 1 high, 1 medium, 2 low |

With no code in the address, this page spins forever. It had not moved after 21 seconds and offers no way out.

**What makes this page its own:** A short 01–03 path shows what is happening, and there is always a way out.

## Existing UI

**Endless wait**

![Existing: Google sign-in return, endless wait](../assets/existing/public_callback.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Google sign-in return](../assets/proposed/auth_callback.light.webp)

### Dark theme

![Proposed, dark: Google sign-in return](../assets/proposed/auth_callback.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Sign-in failed | Google sign-in didn't finish | You may have closed the Google window. Nothing was changed. | Try Google again |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Critical | A cancelled or broken Google return leaves people on "Authenticating…" with no message or link. | Seen for 21s; app/(auth)/callback | Treat a missing code or an `error` parameter as failure at once. |
| 2 | High | No time limit when the server is slow. | Same page | After 8 seconds say it is taking longer; after 20 offer Try again. |
| 3 | Low | Two h1 headings on the page. | Measured | Make the hero text a paragraph. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **No timeout or failure state on the page itself** (CB-01). If the token exchange stalls, the user watches an endless spinner with no way out. | After about 10 seconds, show "This is taking longer than usual" with "Try again" (restart Google sign-in) and "Back to login". - _No screenshot: requires a real Google OAuth round trip, which could not be tested (see README › Limitations)._ | From the second audit |
| 5 | Low | **Spinner and announcements** (CB-02). The spinner has no `role="status"`/`aria-live`. The `h1` helps, but the status change isn't announced. | Wrap the text in `role="status"` and respect `prefers-reduced-motion` for the spin ([DS-02](../shared/design-direction.md)). | From the second audit |

## Screen sizes

Source only: a centred flex column, expected to work at all widths. Not browser-verified.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Status not announced | Source | Low | CB-02 |

## Table, modal, sheet or page?

**Page** with a loading and a failed state. No dialog.

## Data and images kept

Nothing is removed. "Authenticating…" message with the Google sign-in text.

## Field check

0 of the 2 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Authentication; Authenticating.

## Components

- **Reuse as they are:** `Spinner`, `StateDisplay`, `Button`

[Back to the index](../README.md)
