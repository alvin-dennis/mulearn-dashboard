# Problem statement

| | |
|---|---|
| **Route** | `/dashboard/problem-statements/[idOrSlug]` |
| **Score today** | 8/10 |
| **How it was checked** | browser: learner, then compared with the second audit you supplied |
| **Findings** | 1 medium, 6 low |

Calm, readable and focused on one decision. Small fixes only, using the same layout.

**Keep:** The two-column layout with participation on the right.

**What makes this page its own:** The brief reads like a brief; your own progress on it is a three-stop path beside it.

## Existing UI

**Page**

![Existing: Problem statement, page](../assets/existing/student_problem-statements_66b54b8f-fc57-464c-88d9-56239adda250.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Problem statement](../assets/proposed/learner_problem-statement-detail.light.webp)

### Dark theme

![Proposed, dark: Problem statement](../assets/proposed/learner_problem-statement-detail.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | "I'm Trying It" and "Submit Solution" need a sentence on what each does afterwards. | Seen | "Trying it" lists it under Participating; Submit sends a link to the company. |
| 2 | Low | The deadline has no countdown. | Seen | "Jan 14, 2027 · 15 days left". |
| 3 | Low | No link to similar problems at the end. | Seen | "More in IoT / Hardware", using the category page. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Low | **Section titles aren't headings (h1 → h3 jump)** (PS-D-01). "About this problem" and "Your participation" are `CardTitle` (div) (about-section.tsx:63, detail-view.tsx:208); the only other heading is the `h3` "Skills you'll use". | Render both card titles as `h2` and Skills as `h3` ([DS-03](../shared/design-direction.md)). | From the second audit |
| 5 | Low | **Date has no label** (PS-D-02). The meta row shows a calendar icon and "Jan 15, 2027" (`formatDeadline`, detail-view.tsx:176-179) — the user has to guess it is the deadline. | "Deadline 15 Jan 2027 · 18 days left". | From the second audit |
| 6 | Low | **Mobile/tablet put the actions before the problem** (PS-D-03). The `aside` is first in DOM order (detail-view.tsx:205) so on narrow screens "Your participation" sits above "About this problem". | Put About first in the DOM and use `lg:order-*`/`col-start` for the desktop sidebar; on mobile keep a compact sticky "I'm trying it" bar instead. | From the second audit |
| 7 | Low | **Generic tab title** (PS-D-04). `metadata.title = "Problem Statement"` (page.tsx:5) — every statement has the same browser tab name, which hurts a page that is meant to be shared. | `generateMetadata` with the statement title and company. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Two columns; plenty of white space below short content. Good. |
| Tablet 768×1024 | Single column; Share wraps under meta; fine. |
| Mobile 390×844 | Single column; Show more works; action-first order (PS-D-03). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Missing h2s | PS-D-01 | Low | `h2` card titles. |
| Show more has `aria-expanded` — good; the clipped text isn't `aria-hidden`, so AT reads it all anyway (fine) | about-section.tsx:84-91 | — | Keep. |
| "Open" chip contrast | [DS-05](../shared/buttons-and-colour.md) | Low | Token fix. |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Submit solution | Link field | Keep; confirm the exact link after sending |

**Drawn above:** Your submission; Withdraw your submission?; Leave this problem statement?.

## Table, modal, sheet or page?

Page. Submit is a **dialog** with one link field.

## Data and images kept

Nothing is removed. Company, title, status, category, deadline, participants, share, body, skills, participation actions.

## Field check

13 of the 14 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Problem statement not found.

## Components

- **Reuse as they are:** `Card`, `Badge`, `Button`, `MarkdownRenderer`, `Dialog`

[Back to the index](../README.md)
