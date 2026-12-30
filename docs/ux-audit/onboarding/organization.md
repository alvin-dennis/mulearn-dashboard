# Choose organisation

| | |
|---|---|
| **Route** | `/onboarding/organization` |
| **Score today** | 4/10 |
| **How it was checked** | browser: learner, then compared with the second audit you supplied |
| **Findings** | 2 high, 3 medium, 2 low |

Two choices and a grey round arrow at the bottom of an empty screen. It looks unfinished and the action is easy to miss.

**What makes this page its own:** Two large answers, with the button right below them.

## Existing UI

**Page**

![Existing: Choose organisation, page](../assets/existing/student_onboarding_organization.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Choose organisation](../assets/proposed/onboarding_organization.light.webp)

### Dark theme

![Proposed, dark: Choose organisation](../assets/proposed/onboarding_organization.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | The only action is an unlabelled grey circle far below the choices. The back arrow is unnamed too. | Seen; measured 2 unnamed buttons | A full-width Continue directly under the choices. |
| 2 | Medium | "Lets bring out the true YOU" does not say what is asked or why, and lacks its apostrophe. | Seen | "Where are you learning or working? We use this for your campus leaderboard and events." |
| 3 | Medium | A person who already finished onboarding can open this page again with no explanation. | Seen | Redirect, or label it as editing existing details. |
| 4 | Low | Emoji icons differ by device and clash with the line icons elsewhere. | Seen | Use the icon set. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | High | **Next is an unlabeled floating circle; Back is an unlabeled arrow** (ONB-O-02). Same as [Choose interests](../onboarding/interests.md). The disabled Next is a grey circle with no explanation; automated check: 2 unnamed buttons. | Labelled "Continue" button under the options, with helper text while disabled. | From the second audit |
| 6 | Medium | **The question repeats signup and reuses another step's heading** (ONB-O-01). "Which one feels like you? Learner / Working Professional". The account already chose "Learner" and its student status during registration, and the identical heading is used for the domain picker on the Interests page. | If this page stays, pre-select from the saved profile and title it for what it does ("Where do you study or work?"). Better: retire it in favour of Settings › Organization and the register details step, which already cover the same data. | From the second audit |
| 7 | Low | **Orphan route** (ONB-O-03). No nav item, CTA or guard sends users here (grep for `/onboarding/organization` finds only route lists and this page). | Decide whether it's still needed. If yes, link it from the home "Next step" card when the user has no organisation. If not, delete it and its route entries. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Centred column; Next far below the options. |
| Tablet 768×1024 | Same as desktop, narrower. |
| Mobile 390×844 | Fits on one screen. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Icon-only Next/Back with no names | Automated check | High | ONB-O-02 |
| Option rows lack radio semantics | Source | Medium | `role="radiogroup"` / `role="radio"` + `aria-checked` |

## Table, modal, sheet or page?

**Page**: a first-run form with long searchable lists.

## Data and images kept

Nothing is removed. The question, Learner and Working Professional choices, back and next.

## Field check

4 of the 5 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Lets bring out the true YOU.

## Components

- **Reuse as they are:** `OptionCard`, `StepperHeader`, `Button`

[Back to the index](../README.md)
