# Sign in

| | |
|---|---|
| **Route** | `/login` |
| **Score today** | 6/10 |
| **How it was checked** | browser: signed out, then compared with the second audit you supplied |
| **Findings** | 2 high, 3 medium, 6 low |

Clear two-column page that works on a phone. The basics are right; the problems are contrast, unnamed controls and a second visual style for the OTP form.

**Keep:** Email or muid in one field, inline errors, and the logo staying visible on mobile.

**What makes this page its own:** The µLearn crew greets people; the form stays the calmest thing on screen.

## Existing UI

**Login**

![Existing: Sign in, login](../assets/existing/public_login.webp)

**Login-otp**

![Existing: Sign in, login-otp](../assets/existing/flows_login-otp.webp)

**Login-dark**

![Existing: Sign in, login-dark](../assets/existing/public_login.dark.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Sign in](../assets/proposed/auth_login.light.webp)

### Dark theme

![Proposed, dark: Sign in](../assets/proposed/auth_login.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Wrong password | That email and password don't match | Check for typos, or use a one-time code. | Use a code |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | In dark mode the hero headline and the "Sign in" label turn black on blue. | Seen in dark mode; `--primary-foreground` flips to near-black | Keep text on brand blue white in both themes with an `--on-brand` token. |
| 2 | High | The show-password button has no name, so a screen reader announces only "button". The password input is not tied to its label. | Measured: 2 unnamed controls; `FormControl` wraps a div | Add `aria-label="Show password"` with `aria-pressed`, and move `FormControl` directly around the input. |
| 3 | Medium | White on the blue button measures 3.41:1. The copyright line on blue is 1.89:1. | Measured | Darken the fill to about #1769E0 and the copyright text to at least 4.5:1. |
| 4 | Medium | Choosing "Login with OTP" swaps to a bordered card with smaller fields and a different title style. | Seen | Use the same form shell for password and OTP. |
| 5 | Low | The line behind "OR" runs through the letters. | Seen | Give the label a solid background and 12px side padding. |
| 6 | Low | No `autocomplete` hints, so password managers guess. | [`login-form.tsx`](../../../src/features/auth/components/login-form.tsx) | Add `username` and `current-password`. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 7 | Medium | **The primary button style differs from the dashboard** (LOGIN-01). The auth pages use a brand-blue gradient pill with an inset highlight (`shadow-[inset…]`). The dashboard's `Button` default is flat black. Users meet two different "primary" styles in their first minute. | Pick one brand primary (recommended: the μLearn blue, darkened to about #1d6fe0 for 4.5:1) and use it for `Button` `default` everywhere. Drop the inset gradient. | From the second audit |
| 8 | Low | **Inconsistent spelling of the member ID** (LOGIN-02). "Email or MuID" (label), "email@example.com or muid" (placeholder). Profiles say "μID" and the lock screen says "muLearn". | Write "μID" in text (with a tooltip: "Your μLearn ID, e.g. asha@mulearn"). Placeholder: "you@example.com or asha@mulearn". | From the second audit |
| 9 | Low | **Small text-link targets for Forgot password and OTP** (LOGIN-03). "Forgot password?" is 121×20 px, "Login with OTP" 99×20 and "Sign up" 50×18 (automated check). | Give the links `py-2` (≥ 36px tall) on mobile, and present OTP as a secondary button ("Email me a code instead") under the primary. | From the second audit |
| 10 | Low | **Two `h1`s on desktop** (LOGIN-04). The brand panel headline "We Grow As A Community" is an `h1` (`(auth)/layout.tsx:26`), and so is "Welcome back". | Make the brand headline a `p` with display styling. It's decorative and also hidden on mobile. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 11 | Low | **The page title repeats the brand** (LOGIN-B1). The browser tab reads "Sign In \| μLearn \| μLearn". See [DS-22](../shared/app-shell.md). Same on Register, Forgot password and Reset password. | Not specified in the second audit | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Split 50/50. The form column has generous white space. Good. |
| Tablet 768×1024 | The brand panel is hidden (it shows only at `lg`). Single column, good. |
| Mobile 390×844 | Good. The full-width button is reachable, nothing overflows. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| The password visibility toggle has no accessible name | Automated check: 1 unnamed button | High | `aria-label={show ? "Hide password" : "Show password"}` with `aria-pressed` |
| The password input isn't associated with its label | Automated check: `input[password]` unlabeled | High | Make `FormLabel htmlFor` point at the input id; the input-group wrapper breaks `FormControl` |
| White on #2e85fe for "Sign in" (3.88:1) | Probe on the same token | Medium | [DS-18](../shared/buttons-and-colour.md) |
| Copyright text at 60% white on blue is about 2.6:1 | Visual, token `text-secondary` | Low | Use solid white at 14px |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| OTP request and code entry (inline, not a dialog) | Free-text code field, no resend and no timer | Six-digit field with `inputmode="numeric"` and `one-time-code`; "Resend in 0:30"; show the address the code went to with a Change link |

**Drawn above:** One-time code; Login with OTP.

## Table, modal, sheet or page?

**Page**. The one-time code stays a **dialog**: one short field, and the email behind it stays visible.

## Data and images kept

Nothing is removed. Email or muid, Password, Forgot password, Login with OTP, Continue with Google, Sign up link, hero line and copyright.

## Field check

7 of the 7 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `Form`, `Input`, `Label`, `Button`, `Tabs`
- **New shared component:** `PasswordInput` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
