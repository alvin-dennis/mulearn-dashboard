# Company jobs

| | |
|---|---|
| **Route** | `/dashboard/company/jobs` |
| **Score today** | 6/10 |
| **How it was checked** | browser: company, empty list; filled list from code, then compared with the second audit you supplied |
| **Findings** | 5 medium, 2 low |

Good empty state. A filled list needs numbers a recruiter can scan.

**What makes this page its own:** Each job carries its own applicant count and freshness, so a stale posting is obvious.

## Existing UI

**Page**

![Existing: Company jobs, page](../assets/existing/company_company_jobs.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Company jobs](../assets/proposed/company_jobs.light.webp)

### Dark theme

![Proposed, dark: Company jobs](../assets/proposed/company_jobs.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No jobs posted yet | Creating your first listing takes about three minutes. | Create your first job |
| No match | No matching jobs | Try another word. | Clear search |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | Search shrinks to "Searc" on a phone. | Seen at 390px | Full-width search row. |
| 2 | Medium | The empty-state button is square; the header one is round. | Seen | Default `Button` size in both. |
| 3 | Low | Extra padding compared with other company pages. | Seen | Standard padding. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **The CTA leads to an edit flow that can't fix the most likely problem** (CO-JOBS-01). "Update Company Registration" goes to `/dashboard/company/profile/edit` (:100-104). There, the verification document field is disabled ("cannot be changed", step-legal.tsx:61-74), and step 1 rejects the founded year accepted at registration (CO-PROF-B1). | Make the primary message "Nothing to do — we'll email you when approved", with "Review your registration" as a secondary link to a read-only summary. Allow editing the document link while pending. | From the second audit |
| 5 | Medium | **The blurred page underneath still loads, fails and stays in the accessibility tree** (CO-JOBS-03). `children` are still rendered (`pointer-events-none select-none opacity-30 blur-[2px]`, :67-69). The jobs queries fire and 400. "We couldn't load the jobs waiting for your approval… Try again" shows through the blur. The wrapper has no `inert` or `aria-hidden`, so screen readers can read the blurred header, search and error. A keyboard trace from the page reached the overlay CTA first (the blurred controls were not hit in 8 Tabs), so focus behaviour **Needs further verification**. | Don't render children while locked. Render a static skeleton preview instead, or add `inert` and `aria-hidden="true"` to the blurred wrapper. | From the second audit |
| 6 | Medium | **Pattern not reused across the workspace** (CO-JOBS-04). `CompanyStatusGuard` is imported only by the 4 job routes (grep). Tasks, mentors, analytics and the other pages fail in their own ways (table in [Company dashboard](../company/home.md)). | Move the status check to the company layout and render one banner or locked state for every gated page. | From the second audit |
| 7 | Low | **The overlay is triple-worded and gives no timeline or context** (CO-JOBS-02). The chip, the heading, the body and the extra caption all say "locked until verified". There's no submitted date, no expected review time and no contact. | Heading "Jobs unlock after verification". Body: "We're reviewing <Company> (submitted <date>). Most reviews take a few working days." Remove the caption and keep the chip. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | The overlay is centred about 150 px from the top. Fine. |
| Tablet 768×1024 | Fine. |
| Mobile 390×844 | The overlay card fits. The blurred header shows a truncated "Searc" search box and a "+ New" button behind it. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| The blurred content is not `inert` or `aria-hidden` (CO-JOBS-03). | :67-69 | Medium | `inert` + `aria-hidden`. |
| The jobs search has only a placeholder ("Search jobs..."). | Results `unlabeled`, jobs-page-header.tsx:49-51 | High (when unlocked) | Add `aria-label="Search jobs"`. |
| The overlay is not announced: there is no `role="status"` or focus move, so screen-reader users land on a blurred page. | :71-122 | Medium | Give the card `role="region" aria-labelledby` and move focus to its heading on mount. |
| The chip is orange text on a pale tint ("Pending Verification") ([DS-05](../shared/buttons-and-colour.md)). | Screenshot | Low | Use darker text. |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Request changes / Reject job | A note for the mentor | Keep; good wording |
| Delete Job | Names the job and lists effects | Keep |

**Drawn above:** Request changes; Reject this job?.

## Table, modal, sheet or page?

Paged **table**: recruiters compare status, applicants and date. Approve and Request changes use **dialogs**.

## Data and images kept

Nothing is removed. Count, search, sort, Create Job, pending approvals from mentors, and per job: title, type, location, pay, status, applicants, posted date, actions.

## Field check

8 of the 15 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Sort jobs; New; Unable to load company profile; Feature Locked.

## Components

- **Reuse as they are:** `PageHeader`, `Table`, `Badge`, `Tabs`, `Alert`, `ConfirmDialog`, `StateDisplay`

[Back to the index](../README.md)
