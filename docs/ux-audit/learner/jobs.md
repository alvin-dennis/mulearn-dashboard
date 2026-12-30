# Jobs

| | |
|---|---|
| **Route** | `/dashboard/jobs` |
| **Score today** | 6/10 |
| **How it was checked** | browser: learner, eight job dialogs, then compared with the second audit you supplied |
| **Findings** | 5 high, 7 medium, 5 low |

A solid job board that hides job titles and buries the apply form.

**Keep:** The eligibility message that names the missing karma. It is the best error in the product.

**What makes this page its own:** Pay and "can I apply?" sit on the first line, so nobody opens ten jobs to find one.

## Existing UI

**Page**

![Existing: Jobs, page](../assets/existing/student_jobs.webp)

**Details**

![Existing: Jobs, details](../assets/existing/student_jobs.modal1.webp)

**Not eligible**

![Existing: Jobs, not eligible](../assets/existing/student_jobs.modal8.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Jobs](../assets/proposed/learner_jobs.light.webp)

### Dark theme

![Proposed, dark: Jobs](../assets/proposed/learner_jobs.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No match | No jobs match these filters | Try another type or location. | Clear filters |
| Not eligible | You need 1,000 karma to apply | You have 640. These tasks get you there. | Find tasks |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Titles are cut at about 22 letters with space to spare ("Technical Writing Gig:…"). | Seen | Let titles wrap to two lines. |
| 2 | High | Opening a job jumps focus to Resume Link, past the description. | Seen on six of eight dialogs | Focus the title; the form comes after an Apply button. |
| 3 | Medium | "Remote" appears as both the job type and the location. | Seen | Show it once. |
| 4 | Medium | Apply Now is faded without saying a resume link is needed. | [`apply-job-dialog.tsx:132`](../../../src/features/company-jobs/components/apply-job-dialog.tsx#L132) | Leave it enabled and show the field error. |
| 5 | Medium | The bare date could be posted or closing. | Seen | "Posted 15 Nov 2026". |
| 6 | Medium | Not in the learner's menu. | [`nav-config.ts:353`](../../../src/lib/nav-config.ts#L353) | Restore the commented-out item. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 7 | High | **Job titles truncated to one line, with 80px of the line wasted** (JOBS-01). The title block has `pr-20` (public-job-card.tsx:35) reserving space for a top-right element that no longer exists, and the `h3` is `line-clamp-1` (line 51). | Remove `pr-20`; use `line-clamp-2`; add `title={job.title}` for hover. | From the second audit |
| 8 | High | **Tablet: search box pushed past the viewport** (JOBS-02). Toolbar is `sm:flex-row` with tabs + sort + `max-w-xs` search (jobs-page-client.tsx:149-268); with the 240px sidebar ([DS-16](../shared/app-shell.md)) it doesn't fit. | Stack toolbar until `lg` (`lg:flex-row`), search full-width on its own row; fix [DS-16](../shared/app-shell.md). | From the second audit |
| 9 | High | **Search input and its clear button are unlabeled** (JOBS-03). `Input id="jobs-search"` has only a placeholder (jobs-page-client.tsx:243-256); the clear `Button` contains only an `X` icon (lines 257-266). | `aria-label={tab === "browse" ? "Search jobs" : "Search applications"}`; clear button `aria-label="Clear search"`. | From the second audit |
| 10 | Medium | **No filters, despite promising matching** (JOBS-04). Subtitle "Discover opportunities that match your skills and karma level" (jobs-page-client.tsx:142-144), but there is only sort + text search. Cards don't say whether the learner is eligible; that appears only in the modal (job-detail-modal.tsx:110-114, 368-386). | Add filter chips: Type (Internship, Gig, Full-time, Part-time), Location (Remote / city), Paid only, "I'm eligible". Show an "Eligible" / "Not eligible yet" badge on each card (the API already returns `eligibility`). | From the second audit |
| 11 | Medium | **"Apply Now" is disabled with no reason; the required field is below the fold** (JOBS-05). The Apply button is disabled until a resume link is entered (job-detail-modal.tsx:445-452), but the Resume Link field is at the very bottom of a long scrolling modal with hidden scrollbar ([DS-01](../shared/design-direction.md)). | Keep "Apply" enabled and move to a second step ("Apply → resume + note"), or pin a "Resume link required" hint next to the disabled button and auto-scroll/focus the field on click. | From the second audit |
| 12 | Medium | **Orphaned from navigation while notifications still send users here** (JOBS-08). Nav item and home quick action are commented out, but application-status notifications deep-link to `/dashboard/jobs`. | If the board is live, restore the nav item (it's already role-filtered); if not, stop linking notifications here. Either way make the choice explicit (feature flag) rather than commented code. | From the second audit |
| 13 | Low | **Rupee amounts shown with a dollar icon** (JOBS-06). Compensation uses `DollarSign` icons (job-detail-modal.tsx:246-258) next to "₹350.00/hr". | `IndianRupee` or a neutral `Wallet`/`Banknote` icon. | From the second audit |
| 14 | Low | **Whole card is one button: long accessible name, heading inside a button** (JOBS-07). `PublicJobCard` wraps company, `h3`, meta, badges and date in a single `<button>` (public-job-card.tsx:29-103). | Card as `<article>` with the title as the button/link (stretched-link pattern) and `aria-describedby` for meta. | From the second audit |
| 15 | Low | **Access rule and comments disagree** (JOBS-09). Described as the Learner board, but `dynamicCheck` admits every role except Mentor/Company (route-access.ts:270-278); Enabler can browse and apply. Mentors/Companies get a silent redirect ([DS-24](../shared/states.md)). | Document the intended audience; show the lock-screen pattern with a reason for blocked roles. | From the second audit |
| 16 | Low | **Sort control is heavier than the content** (JOBS-10). Outlined blue pill "Sort" + 10px "Newest First" chip; tab count badges 10px ([DS-04](../shared/design-direction.md)). | Plain `Select` labelled "Sort by" showing the current value at 14px. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 17 | Low | **Page size request ignored** (JOBS-B1). 10 cards and "Page 1 of 2". The API seems to ignore the parameter name sent by `usePublicJobs`; check the query-param mapping. | `perPage: 21` (jobs-page-client.tsx:109) → all 12 jobs on one page. | Needs checking |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 3-column grid; titles still truncated on longer names (JOBS-01). |
| Tablet 768×1024 | 2 columns, titles cut to one word; search clipped (JOBS-01, JOBS-02). |
| Mobile 390×844 | Single column, toolbar stacks (tabs / sort + search); titles readable at full width; 2508px page for 10 jobs. Pagination buttons 32px ([DS-09](../shared/forms.md)). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Search unlabeled; clear button unnamed | Automated + probe | High | `aria-label`s |
| Card button name = all card text | Probe | Low | Stretched link on title |
| Disabled Apply with no explanation | Modal screenshot | Medium | Hint / `aria-describedby` |
| 10px tab badges/sort chip | Source | Low | [DS-04](../shared/design-direction.md) |
| Pagination doesn't announce page change; no `nav` landmark | jobs-page-client.tsx:303-325 | Low | `<nav aria-label="Pagination">` + `aria-live` |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Job details and apply | One dialog with everything | Sheet: summary, description, then the form |
| Rate company | Stars and comment | Keep as a dialog |

**Drawn above:** Apply: Backend Engineer (Python); My Applications; Resubmit Application; Withdraw Application?; Rate Coirworks Software.

## Table, modal, sheet or page?

A **list beside details** on a laptop, so jobs can be compared without opening and closing. On a phone the details open in a **sheet**.

## Data and images kept

Nothing is removed. Two tabs, count, sort, search, and per job: company, title, type, location, pay, certificate, date, details.

## Field check

15 of the 21 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Oldest First; Title (A → Z); Title (Z → A); Job Description; Not specified.

## Components

- **Reuse as they are:** `Tabs`, `Card`, `Badge`, `Select`, `Sheet`, `Form`, `Alert`, `Pagination`
- **New shared component:** `ReviewDesk` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
