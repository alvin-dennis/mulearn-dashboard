# Change password

| | |
|---|---|
| **Route** | `/dashboard/settings/account` |
| **Score today** | 4/10 |
| **How it was checked** | browser: learner, then compared with the second audit you supplied |
| **Findings** | 3 high, 5 medium, 2 low |

A floating card in the middle of the page, with placeholders instead of labels.

**What makes this page its own:** Three fields, one rule that ticks itself, nothing else on the page.

## Existing UI

**Page**

![Existing: Change password, page](../assets/existing/student_settings_account.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Change password](../assets/proposed/settings_account.light.webp)

### Dark theme

![Proposed, dark: Change password](../assets/proposed/settings_account.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Wrong current password | That isn't your current password | Try again, or reset it by email. | Forgot password? |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Placeholders are the only labels, so they vanish while typing. | Seen; measured. Also in the second audit (SET-ACC-02) | Labels above fields. |
| 2 | High | Three unnamed eye buttons. | Measured | Named Show buttons. |
| 3 | Medium | No way back to Settings. | Seen | Back link. |
| 4 | Medium | Password rules are not shown. | Seen. Also in the second audit (SET-ACC-03) | "At least 8 characters" under the new password. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | High | **Show/hide password buttons have no accessible name or state** (SET-ACC-01). Each eye button is `Button size="icon" variant="ghost"` containing only an `Eye`/`EyeOff` icon (change-password-form.tsx:65-77, 97-109, 127-139). No `aria-label`, no `aria-pressed`. | `aria-label={show.current ? "Hide current password" : "Show current password"}` and `aria-pressed={show.current}`; same for the other two. Extract a shared `PasswordInput` (the login/register pages likely have the same pattern). | From the second audit |
| 6 | Medium | **Error messages are not connected to their inputs** (SET-ACC-04). Errors render as `<p className="text-sm text-destructive">` (form.tsx:79-83, 111-113, 141-145) with no `id`, no `aria-describedby` on the input and no `aria-invalid`, so the `Input`'s built-in `aria-invalid:` styles (input.tsx:7) never fire either. | Use `FormField`/`FormControl`/`FormMessage`, which wire `aria-invalid` and `aria-describedby` automatically. | From the second audit |
| 7 | Medium | **No `autocomplete` hints for password managers** (SET-ACC-05). Inputs have no `autoComplete` (form.tsx:58-64, 90-96, 120-126). | `autoComplete="current-password"` on the first field and `"new-password"` on the other two; add a hidden `username` field with the user's email/µID for managers that need it. | From the second audit |
| 8 | Medium | **Full-height centring breaks the dashboard layout** (SET-ACC-06). `section.flex min-h-screen items-center justify-center` (page.tsx:7) inside a shell that already has a 68px top bar and padding. | Drop `min-h-screen`/centring; left-align a `max-w-md` form under a `PageHeader` with a "← Settings" back link, like other settings pages. | From the second audit |
| 9 | Low | **Success sends the user to Profile** (SET-ACC-07). `onSuccess` shows a toast and `router.push("/dashboard/profile")` (use-change-password.ts:15-20). | Stay on the page, reset the form and show an inline success `Alert` ("Password updated. You're still signed in on this device."). | From the second audit |
| 10 | Low | **Decorative submit button and contrast** (SET-ACC-08). Full-width gradient pill with glow; white on `#2e85fe` measured 3.88:1 by the probe ([DS-18](../shared/buttons-and-colour.md), [DS-13](../shared/design-direction.md)). | Follow [DS-18](../shared/buttons-and-colour.md) fix; use the standard primary button width (auto) aligned left. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Card centred in an over-tall box; page scrolls to 1020px; sidebar background ends early (SET-ACC-06). |
| Tablet 768×1024 | Same pattern, scrollHeight 1144px on a 1024px screen. |
| Mobile 390×844 | Card fits width; ~200px blank above it because of vertical centring; scrollHeight 956px. Eye buttons are 36px ([DS-09](../shared/forms.md)). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| 3 unnamed icon buttons, no `aria-pressed` | Automated results, form.tsx:65-139 | High | `aria-label` + `aria-pressed` |
| Errors not linked (`aria-describedby`/`aria-invalid` missing) | form.tsx:79-145 | Medium | `FormMessage` pattern |
| Labels `sr-only`; placeholder as visible label | form.tsx:54,86,116 | Medium | Visible labels |
| No `autocomplete` tokens (WCAG 1.3.5 Identify Input Purpose) | form.tsx:58-126 | Medium | `current-password`/`new-password` |
| Primary button contrast 3.88:1 | probe.js | Medium | [DS-18](../shared/buttons-and-colour.md) |

## Table, modal, sheet or page?

Short form on a page. No dialog.

## Data and images kept

Nothing is removed. Current, new and confirm password; Change Password.

## Field check

1 of the 1 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `PageHeader`, `Card`, `Form`, `Button`
- **New shared component:** `PasswordInput` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
