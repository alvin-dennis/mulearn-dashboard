# Forgot password

| | |
|---|---|
| **Route** | `/forgot-password` |
| **Score today** | 7/10 |
| **How it was checked** | browser: signed out, then compared with the second audit you supplied |
| **Findings** | 3 medium, 3 low |

Short and clear. It needs consistency with sign-in more than change.

**Keep:** One field, one action and a route back to login.

**What makes this page its own:** The answer appears right under the button, with a countdown, so nobody wonders if it worked.

## Existing UI

**Page**

![Existing: Forgot password, page](../assets/existing/public_forgot-password.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Forgot password](../assets/proposed/auth_forgot-password.light.webp)

### Dark theme

![Proposed, dark: Forgot password](../assets/proposed/auth_forgot-password.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | On a phone the card has no logo, unlike sign in and register. | Seen at 390px | Reuse the sign-in shell with the logo. |
| 2 | Medium | The button label is 3.41:1 on blue. | Measured | Use the darker brand fill. |
| 3 | Low | The success state should not reveal whether an account exists, and should say what to do if no email comes. | Copy review | "If an account matches, a link is on its way. Nothing after 5 minutes? Check spam or resend." |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **The form title isn't a heading, and there's no h1 on mobile** (FP-01). "Forgot password?" is styled text, not a heading. On desktop the only `h1` is the decorative brand panel. On tablet and mobile, where that panel is hidden, the page has **zero headings** (automated check: `h1=0`, no headings). | Render the title as `h1` and demote the brand headline (LOGIN-04). | From the second audit |
| 5 | Low | **Card style differs from Login and Register** (FP-02). **Suggested improvement:** pick one auth form container (recommended: no card, like Login) and use it on all five auth routes. | Pick one auth form container (recommended: no card, like Login) and use it on all five auth routes. | From the second audit |
| 6 | Low | **"Back to login" is a small text link above the title** (FP-03). 110×20px target placed before the heading. | Move it under the submit button as "Remembered it? Sign in", with ≥ 36px height. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Split layout, card on the right. Fine. |
| Tablet 768×1024 | Centred card. Fine. |
| Mobile 390×844 | Card with 24px margins, vertically centred. Fine. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| No headings on tablet and mobile | Automated check | Medium | FP-01 |
| White on #2e85fe on the submit button (3.88:1) | Token | Medium | [DS-18](../shared/buttons-and-colour.md) |

## Table, modal, sheet or page?

**Page**. The result replaces nothing and opens no dialog; it appears under the button.

## Data and images kept

Nothing is removed. Email or muid field, Send reset link, Back to login.

## Field check

3 of the 3 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `Card`, `Form`, `Input`, `Button`, `Alert`

[Back to the index](../README.md)
