# Job and applicants

| | |
|---|---|
| **Route** | `/dashboard/company/jobs/[jobId]` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 2 medium, 3 low |

Everything is here, with the applicants below a long job description.

**What makes this page its own:** Applicants move through visible stages, so 84 people never become 84 unread rows.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Job and applicants, laptop](../assets/existing/code_company_job-detail.webp)

**Phone**

![Existing: Job and applicants, phone](../assets/existing/code_company_job-detail-phone.webp)

**Dialog: Add Eligibility Rule**

![Existing: Job and applicants, dialog: add eligibility rule](../assets/existing/code_company_job-detail.modal-add-rule.webp)

**Dialog: Delete Job**

![Existing: Job and applicants, dialog: delete job](../assets/existing/code_company_job-detail.modal-delete.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Job and applicants](../assets/proposed/company_job-detail.light.webp)

### Dark theme

![Proposed, dark: Job and applicants](../assets/proposed/company_job-detail.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No applicants | No one has applied yet | Share the job or loosen its rules. | Copy job link |
| Waiting for approval | This job is waiting for approval | Learners can't see it yet. | Approve |
| Rejected | This job was rejected | "This role is already open." | Edit and resubmit |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Applicants sit after the full description, although they are the daily task. | [`applicants-section.tsx:207`](../../../src/features/company-jobs/components/applicants-section.tsx#L207) | Applicants tab first. |
| 2 | Medium | "Move to" sits in each row with no confirmation for a rejection. | [`applicant-row.tsx:141`](../../../src/features/company-jobs/components/applicant-row.tsx#L141) | Ask only for Reject, with the optional reason. |
| 3 | Low | Fields such as pay repeat as separate labelled blocks. | [`job-detail-view.tsx:201`](../../../src/features/company-jobs/components/job-detail-view.tsx#L201) | One details line. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **Every error is reported as "Job not found … doesn't exist or has been deleted"** (CO-JOB-D-01). Any `isError` from `useJobDetail` renders "Job not found / The job you're looking for doesn't exist or has been deleted." (job-detail-client.tsx:79-97). That includes 403 (co-admin without access), 5xx and network failures. There's no retry. | Branch on status: 404 → "not found"; 403 → "You don't have access to this job"; other → "Couldn't load this job. [Try again]". | From the second audit |
| 5 | Low | **Delete has the same weight as Edit, and the header can overflow with long titles** (CO-JOB-D-02). Delete is an outline button beside Edit (:177-186). It is protected by `JobDeleteDialog`. The h1 and status pill sit in `flex items-center gap-3` with no `flex-wrap` or `break-words` (:119-131), so a long unbroken title can push the pill off-screen on mobile. | Move Delete into a "More ⋯" `DropdownMenu`. Add `flex-wrap` and `break-words` to the title row. | From the second audit |
| 6 | Low | **Micro-labels and a long single-column page** (CO-JOB-D-03). Detail labels are 12 px uppercase ([DS-04](../shared/design-direction.md)-adjacent). Rules and applicants stack under the description, so on mobile the applicants (the main reason to open a job) end up at the bottom. | Use tabs "Overview · Applicants (n) · Rules", with Applicants as the default once a job has applicants. | Needs checking |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Not rendered. A 4-column details grid by source (`lg:grid-cols-4`). |
| Tablet 768×1024 | Not rendered. A 2-column grid. The full sidebar may squeeze the header actions ([DS-16](../shared/app-shell.md)). |
| Mobile 390×844 | Not rendered. The header actions wrap (`flex-wrap`). Title overflow risk (CO-JOB-D-02). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| The status pill colour carries meaning. The label text is present, but the coloured text on its tint is likely low contrast ([DS-05](../shared/buttons-and-colour.md)). | :123-130 | Low | Use darker text tokens. |
| Decorative icons (`Briefcase`, `MapPin`) without `aria-hidden`. | :133, :197 | Low | Add `aria-hidden`. |
| The error state has an h2 but no h1. | job-detail-client.tsx:88 | Low | Use an h1 in error states. |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Reject applicant | Reason field in the row | Small dialog with the same field |

**Drawn above:** Rahul Nambiar; Add Eligibility Rule; Request changes.

## Table, modal, sheet or page?

Page with **tabs**. Stage **funnel** over a paged **table**; one applicant opens in a **sheet** with résumé link and stage.

## Data and images kept

Nothing is removed. Title, status, pay, dates, description, deliverables, perks, rules, owner's note, applicants with karma, resume, cover note, stage, feedback, delete job.

## Field check

24 of the 32 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Job not found; Not specified; Reason; Unable to load company profile; Feature Locked.

## Components

- **Reuse as they are:** `Tabs`, `Table`, `Sheet`, `Select`, `Badge`, `Alert`, `QueryErrorState`

[Back to the index](../README.md)
