# Reset password

| | |
|---|---|
| **Route** | `/reset-password` |
| **Score today** | 7/10 |
| **How it was checked** | browser: signed out without a token; valid-token form from code, then compared with the second audit you supplied |
| **Findings** | 3 medium, 2 low |

The invalid-link state is good: it names the problem and offers the next step.

**Keep:** "Invalid Link" with a Request new link button.

**What makes this page its own:** The password rule ticks itself off while you type.

## Existing UI

**Invalid link**

![Existing: Reset password, invalid link](../assets/existing/public_reset-password.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Reset password](../assets/proposed/auth_reset-password.light.webp)

### Dark theme

![Proposed, dark: Reset password](../assets/proposed/auth_reset-password.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Expired link | This link has expired | Reset links work once and for a short time. | Request new link |
| Link checked | Verifying your reset link | This takes a moment. | none |
| Bad link | Link Expired or Invalid | Ask for a new one. Links work for a short time. | Send a new link |
| Done | Password reset successful | Sign in with your new password. | Sign In |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | The red icon is alarming for a routine expired link. | Seen | Use a neutral clock icon and "This link has expired". |
| 2 | Medium | Password rules are not visible before an error. | [`reset-password-form.tsx`](../../../src/features/auth/components/reset-password-form.tsx) | List rules under the field and tick them as they are met. |
| 3 | Low | No logo on mobile. | Seen at 390px | Shared auth shell. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **No heading on tablet and mobile** (RP-01). Same mechanism as [Forgot password](../auth/forgot-password.md): "Invalid Link" is not a heading. With the brand panel hidden, the page has `h1=0`. | Make the card title an `h1`. | From the second audit |
| 5 | Low | **The error state doesn't distinguish expired from malformed links** (RP-02). One message ("invalid or missing a token") covers missing, malformed and expired tokens. | "This link has expired. Reset links last 30 minutes." vs "This link is incomplete. Copy the full link from the email." Pre-fill the email on "Request new link" when known. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Fine |
| Tablet 768×1024 | Fine |
| Mobile 390×844 | Fine |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| No headings on tablet and mobile | Automated check | Medium | RP-01 |
| The new-password form (with a valid token) likely shares the unnamed visibility-toggle pattern | Source pattern shared with login/register | Medium | Same fix as LOGIN-A1 (Needs further verification) |

## Table, modal, sheet or page?

**Page**. An expired link shows a message on the page.

## Data and images kept

Nothing is removed. New password, confirm password, invalid-link message, Request new link.

## Field check

7 of the 7 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `Form`, `Button`, `Alert`
- **New shared component:** `PasswordInput` with a live rule list (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
