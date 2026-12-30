# Settings

| | |
|---|---|
| **Route** | `/dashboard/settings` |
| **Score today** | 5/10 |
| **How it was checked** | browser: all four personas, then compared with the second audit you supplied |
| **Findings** | 5 medium, 3 low |

Two cards that each lead to one form. Privacy and notification choices live elsewhere.

**What makes this page its own:** Two settings, each showing its current value, so you often don't need to open them.

## Existing UI

**Page**

![Existing: Settings, page](../assets/existing/student_settings.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Settings](../assets/proposed/settings_hub.light.webp)

### Dark theme

![Proposed, dark: Settings](../assets/proposed/settings_hub.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | Two tall cards for two links leave the page feeling empty. | Seen | A compact list. |
| 2 | Medium | "Account: Change your password" undersells the page and hides profile privacy, which is on Profile. | Seen | Link to Profile privacy from here. |
| 3 | Low | The company persona sees a campus entry that does not fit. | Seen | Match the entry to the role. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **A hub page for one or two actions adds a click without adding value** (SET-01). The page only routes to two single-purpose pages. For Company users the RoleGate removes "Campus", leaving a one-card page (automated headings for Company: `H1:Settings, H2:Account` only). | Turn `/dashboard/settings` into the real settings page (sections on one page or a left sub-nav) and render the password form and campus form inline; see §7. | From the second audit |
| 5 | Medium | **Cards look clickable but only the small "Open" text is a link** (SET-02). The `Card` has a border, radius and shadow, but the link is only the `Button asChild variant="link"` with "Open ›" (page.tsx:39-44). Clicking the title, icon or description does nothing. | Make the whole card one `<Link>` (stretched-link pattern: `relative` card + `after:absolute after:inset-0` on the link) with a `focus-visible` ring on the card, and keep the chevron as a visual cue only. | From the second audit |
| 6 | Medium | **Settings users expect are scattered across the app and not linked here** (SET-04). Theme lives in the top bar, Discord connection at `/dashboard/connect-discord` (only linked from a home banner, [`connect-banner.tsx:61`](../../../src/components/dashboard/connect-banner.tsx#L61)), profile edit on the profile page, and there are no notification preferences. None of these is reachable from Settings. | Add sections or link rows for "Profile", "Connected accounts (Discord)", "Appearance (theme)" and later "Notifications". See §7. | The cited code is unchanged |
| 7 | Low | **Naming doesn't match the destination** (SET-03). Subtitle says "Manage your account and organization details" (page.tsx:20), the card says "Campus — Change your campus details" (page.tsx:56-58), and the destination calls itself "Change Organization" (see [Change organization](../settings/organization.md)). The Account card says only "Change your password", so "Account" over-promises. | Name the cards by what they do: "Password" and "College & department" (or "Campus" everywhere, including the destination's h1 and tab title). | From the second audit |
| 8 | Low | **Ad-hoc header instead of PageHeader** (SET-05). Hand-built `h1` + `p` (page.tsx:17-22) rather than the shared `PageHeader` ([DS-03](../shared/design-direction.md)). | Use `PageHeader title="Settings" description="…"`. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Two cards side by side; large empty area below. Fine. |
| Tablet 768×1024 | Two columns stay (`sm:grid-cols-2`); readable. No clipping found by the automated check. |
| Mobile 390×844 | Cards stack. "Change your campus details." wraps to two lines next to the "Open" link; the link is the only tap target (SET-02). |

Recommendation: whole-card links with 44px minimum height on touch.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Card surface not focusable/clickable; only the small link is | page.tsx:39-44 | Medium | Stretched link + card focus ring |
| Link has `aria-label="Open account settings"` overriding visible text "Open" — acceptable (label contains intent), but the visible word doesn't match the name for speech users ("click Open account…") | page.tsx:39, 63 | Low | Use visible text "Open account settings" visually hidden suffix, or drop `aria-label` and make the card title the link text |
| Brand-blue active sidebar item contrast | [DS-18](../shared/buttons-and-colour.md) | Medium | See [DS-18](../shared/buttons-and-colour.md) |

## Table, modal, sheet or page?

**List** of settings that open their own page. No table or dialog.

## Data and images kept

Nothing is removed. Account and Campus entries with their descriptions.

## Field check

7 of the 7 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `PageHeader`, `Card`, `Separator`, `Button`

[Back to the index](../README.md)
