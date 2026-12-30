# Changelog

| | |
|---|---|
| **Route** | `/dashboard/changelog` |
| **Score today** | 4/10 |
| **How it was checked** | browser: learner, then compared with the second audit you supplied |
| **Findings** | 1 high, 4 medium, 4 low |

Useful content for maintainers, shown as 15,000px of text with pull-request numbers.

**What makes this page its own:** Versions hang on a path, newest first, so you can stop reading where you left off.

## Existing UI

**Page**

![Existing: Changelog, page](../assets/existing/student_changelog.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Changelog](../assets/proposed/learner_changelog.light.webp)

### Dark theme

![Proposed, dark: Changelog](../assets/proposed/learner_changelog.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | The page is 15,000px tall on desktop and about 23,000px on a phone, with no way to jump or search. | Measured | Open the newest version, collapse the rest, add search. |
| 2 | Medium | Each entry opens with "#681 cbe1a05 Thanks @…", before the point. | Seen | Lead with the change; move the reference to the end. |
| 3 | Medium | "Patch changes" and "Minor changes" are developer terms. | Seen | "Fixes" and "New". |
| 4 | Low | "Give us some support!" does not say what happens. | Seen | "Star us on GitHub". |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | Medium | **Developer/admin release notes shown to every user** (CHLOG-01). Entries read like "#675 `e4ae7a4` Thanks @awindsr! - **Mobile app versions** — Admins set the latest and minimum version and the store link … under System → Features." Most recent entries describe admin-only features (notifications management, mobile app versions, achievement bulk issue, campus tools). | Tag entries by audience (learner / mentor / company / admin) in the changeset and filter by the viewer's roles; hide PR/SHA/handle behind a "Technical details" toggle or link to GitHub releases instead. | From the second audit |
| 6 | Medium | **One 15,000px scroll with no dates, TOC or jump** (CHLOG-02). All 43 versions render on one page; desktop height 15,140px, tablet 19,247px, mobile ~23,000px. Versions have no release date and no anchor; the only navigation aid is a back-to-top button after the last entry. | Add dates to version headings, a sticky version list on desktop (`lg:` sidebar) or a version `Select` on mobile, show the latest 5 versions with "Show older", and id-anchors on h2s. | From the second audit |
| 7 | Low | **"Give us some support!" is a vague donate link** (CHLOG-03). The only CTA (primary blue) links to `https://mulearn.org/donate` in a new tab (:97-107) with no indication of destination or new tab. | "Donate to μLearn ↗" (secondary style), and a separate "Send feedback" action if feedback is what the intro asks for ("Thanks everyone for your feedback!"). | From the second audit |
| 8 | Low | **Semver jargon and tiny targets** (CHLOG-04). Section labels "PATCH CHANGES"/"MINOR CHANGES"; PR links and commit SHAs are ~18px-tall targets (automated `small`: `#681 33x18`, `cbe1a05 60x18`). | "Improvements" / "Fixes"; drop SHA links from the user view. | From the second audit |
| 9 | Low | **Layout differs from every other page** (CHLOG-05). Centred column, 48px h1, `py-20` top padding (page.tsx:84-89) vs the left-aligned `PageHeader` used elsewhere. | `PageHeader title="What's new"` and a `max-w-3xl` content column aligned left. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Readable column; 15,140px. |
| Tablet 768×1024 | Same; 19,247px. |
| Mobile 390×844 | Text reflows well; ~23,000px; no TOC (CHLOG-02). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Small link targets (PR/SHA) | Automated `small` list | Low | Larger hit areas or remove. |
| New-tab link without warning | Donate button (:101-103) | Low | "↗" + `aria-label` "(opens in new tab)". |
| `prose-none` paragraphs rendered `inline` inside list items (:52) | page.tsx:52 | Low | Fine visually; ensure multi-paragraph entries keep breaks. |
| Correct h1/h2/h3 structure — good | Automated headings | — | Keep. |

## Table, modal, sheet or page?

Page with one collapsible **card** per version. No table.

## Data and images kept

Nothing is removed. Intro, support button, every version and every entry, including links and credits.

## Field check

0 of the 1 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Changelog.

## Components

- **Reuse as they are:** `Card`, `Input`, `Badge`, `VersionBadge`, `Button`

[Back to the index](../README.md)
