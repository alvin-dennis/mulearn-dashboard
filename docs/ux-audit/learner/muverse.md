# µVerse

| | |
|---|---|
| **Route** | `/dashboard/muverse` |
| **Score today** | 5/10 |
| **How it was checked** | browser: learner, then compared with the second audit you supplied |
| **Findings** | 3 medium, 3 low |

A nice-looking teaser sitting among real tools.

**What makes this page its own:** The µLearn astronaut turns a dead end into a doorstep: one line and two useful exits.

## Existing UI

**Page**

![Existing: µVerse, page](../assets/existing/student_muverse.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: µVerse](../assets/proposed/learner_muverse.light.webp)

### Dark theme

![Proposed, dark: µVerse](../assets/proposed/learner_muverse.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | A permanent menu item leads to nothing usable. | [`app-sidebar.tsx`](../../../src/components/dashboard/app-sidebar.tsx); seen | Mark it "Soon" in the menu. |
| 2 | Medium | It is "µVerse" in the menu and "MuVerse" on the page. | Seen. Also in the second audit (MUV-02) | µVerse in both. Use U+03BC everywhere ("μVerse") and the same form in h1 and metadata. |
| 3 | Low | The gradient title style appears nowhere else. | Seen | Use the shared page heading. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **A dead-end placeholder occupies a primary nav slot** (MUV-01). The sidebar lists "µVerse" as a main item (nav-config.ts:341-347) for every role, and the page only says "coming soon" with "Back to Home". | Hide the nav item until launch (feature flag), or move it to a "Coming soon" footer entry. If it stays, explain what it is and offer "Notify me". | From the second audit |
| 5 | Low | **Underlined "Verse" looks like a link** (MUV-03). `textDecoration: "underline"` with a blue underline on non-interactive text (:27-30). | Remove the underline or replace with a non-text decorative bar. | From the second audit |
| 6 | Low | **No content: what is MuVerse, when, how to follow** (MUV-04). Copy is "A whole new dimension of the μLearn experience is being crafted. MuVerse is coming soon." (:44-45). | 2–3 bullets on what it will offer, an expected timeframe if known, and a link to the announcement channel. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Centred, fine. |
| Tablet 768×1024 | Centred, fine. |
| Mobile 390×844 | Fine; the capture shows a red/blue colour fringe on "Mu" — likely the fade-in animation caught mid-frame. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Fade-in animations without reduced-motion handling | `animate-fade-in*` classes (:17, 39, 49), [DS-02](../shared/design-direction.md) | Low | `motion-safe:`. |
| Micro sign in nav label | MUV-02 | Low | Use U+03BC. |
| Hover `scale-105` on the button | :54 | Low | `motion-safe:`. |

## Table, modal, sheet or page?

Single state page. No table or dialog.

## Data and images kept

Nothing is removed. Title, coming-soon text and Back to Home.

## Field check

0 of the 2 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Muverse.

## Components

- **Reuse as they are:** `StateDisplay`, `Badge`, `Button`

[Back to the index](../README.md)
