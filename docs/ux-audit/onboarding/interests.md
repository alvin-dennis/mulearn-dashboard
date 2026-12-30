# Choose interests

| | |
|---|---|
| **Route** | `/onboarding/interests` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 2 high, 6 medium, 3 low |

Reached only by accounts with no interest set. The supplied learner is redirected away, so this review is from code.

**What makes this page its own:** The four µLearn characters turn an abstract question into an easy one.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Choose interests, laptop](../assets/existing/code_onboarding_interests.webp)

**Phone**

![Existing: Choose interests, phone](../assets/existing/code_onboarding_interests-phone.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Choose interests](../assets/proposed/onboarding_interests.light.webp)

### Dark theme

![Proposed, dark: Choose interests](../assets/proposed/onboarding_interests.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Interests set the whole home experience, yet there is no route back here afterwards. | Redirect seen | Add "Edit interests" in Settings and on the Interest Groups page. |
| 2 | Medium | A choice made here should have an immediate effect people can see. | Flow review | End with "You're in: Web Development" and one starter task. |
| 3 | Medium | The icon-only next button used in onboarding has no accessible name. | Measured on the sibling step | Use a labelled Continue button. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **"Next" is an unlabeled icon floating far from the content** (ONB-I-01). The only way forward is a 56px black circle with an arrow, positioned near the bottom of the viewport, with no text and no accessible name (automated check: unnamed). It shows the shadow-ring artifact described in upstream #361. | A full-width "Continue" button directly under the options (disabled with helper text "Pick at least one" until valid), with the same treatment on every onboarding step. Reference #361 for the shadow fix. | From the second audit |
| 5 | Medium | **The copy says "one" but the step is multi-select** (ONB-I-02). "Which one feels like you?" while three rows can be selected at once. | "What do you enjoy? Pick all that apply." Render checkbox semantics (`role="checkbox"`, `aria-checked`). | From the second audit |
| 6 | Medium | **Learner goals are asked of Mentors and Enablers** (ONB-I-03). Mentors are asked "What's your long-term tech goal? Job / Higher Education / Gig Works…". The guard requires domains for every non-company role, so mentors must answer learner questions to reach their workspace. | For mentors, ask "Which areas can you mentor in?" (maps to IGs, and could pre-fill the mentor application's Preferred IGs) and skip end goals. For enablers, skip this flow or ask about the campus's focus areas. | From the second audit |
| 7 | Medium | **No progress indicator, and onboarding is disconnected from signup** (ONB-I-05). After 3 signup screens, users get 2–3 more screens here with no "step x of y", on a different layout (no split brand panel). | Carry the signup progress header through ("Interests · Step 4 of 4"); see [Create account](../auth/register.md) §7. | From the second audit |
| 8 | Low | **Placeholder-looking emoji and an eyebrow typo** (ONB-I-04). 🎯 is reused for Job, R&D, Gig Works, Higher Education and Social Impact. ✨ and 📋 stand in for the mode choice ([DS-12](../shared/design-direction.md)). The eyebrow reads "Lets bring out the true YOU" (missing apostrophe; shouty "YOU"). | A distinct lucide icon per goal (`Briefcase`, `FlaskConical`, `Rocket`, `Laptop`, `GraduationCap`, `HeartHandshake`). Eyebrow: "Let's personalise μLearn for you". | From the second audit |
| 9 | Low | **Company accounts can open the learner onboarding** (ONB-I-06). `/onboarding/interests` renders the full learner flow for a Company account. The guard exempts companies but the page doesn't redirect them. | Redirect Company accounts to `/dashboard`. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 10 | Medium | **The first-screen Back button can lead back into signup** (ONB-I-B1). **Status:** Needs further verification · **Priority:** Medium | The first screen has no Back, or Back goes to a sensible place (sign out / switch account). | The cited code is unchanged |
| 11 | Low | **Page title repeats the brand** (ONB-I-B2). "Choose Your Path \| μLearn \| μLearn" ([DS-22](../shared/app-shell.md)). | Not specified in the second audit | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Content is 512px wide and centred; the Next circle is far below it (ONB-I-01). |
| Tablet 768×1024 | Not captured separately for this route. The layout is a single centred column (source), expected fine. |
| Mobile 390×844 | First view fits. The goal step (6 options + circle) needs scrolling, so the fixed-position circle can overlap the last option (Needs further verification). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Next and Back buttons are icon-only with no names | Automated check: 2 unnamed buttons | High | `aria-label="Continue"` / `"Back"`, or visible text |
| Option rows don't expose selected state | Source (`interest-selector.tsx`) | Medium | `role="checkbox"` + `aria-checked` inside a `role="group"` with the question as label |
| The success toast is the only confirmation ("Interests saved!") before redirect | Source | Low | Fine if the toast region is `aria-live` (sonner is), keep it |

## Modals and sheets

**Drawn above:** PathFinder Quiz; Your recommended paths; What's your long-term goal?; Welcome to the community.

## Table, modal, sheet or page?

**Page**: a first-run choice that needs full attention.

## Data and images kept

Nothing is removed. The interest cards and the next action.

## Field check

3 of the 7 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Take the PathFinder Quiz; How would you like; Lets bring out the true YOU; Which one feels.

## Components

- **Reuse as they are:** `OptionCard`, `StepperHeader`, `Button`

[Back to the index](../README.md)
