# Edit job

| | |
|---|---|
| **Route** | `/dashboard/company/jobs/[jobId]/edit` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 3 medium, 1 low |

The same steps as Create, with extra states for jobs an owner sent back.

**What makes this page its own:** The reviewer's note stays pinned beside the field it is about.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Edit job, laptop](../assets/existing/code_company_job-edit.webp)

**Phone**

![Existing: Edit job, phone](../assets/existing/code_company_job-edit-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Edit job](../assets/proposed/company_job-edit.light.webp)

### Dark theme

![Proposed, dark: Edit job](../assets/proposed/company_job-edit.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Missing | Unable to load this job | It may have been deleted. | Jobs |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | Editing forces the same four steps in order. | [`job-stepper.tsx:130`](../../../src/features/company-jobs/components/job-stepper/job-stepper.tsx#L130) | Open any step and save there. |
| 2 | Medium | Nothing says whether an edit is live at once or needs approval again. | [`job-review-panel.tsx:88`](../../../src/features/company-jobs/components/job-review-panel.tsx#L88) | State it above Save. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | Medium | **Icon-only back button without an accessible name** (CO-JOB-E-01). `<Button variant="ghost" size="sm"><ArrowLeft/></Button>` has no `aria-label` (:81-88). The same pattern on Create job is browser-confirmed as unnamed (results-company.json, `company-jobs-create`). | `aria-label="Back to job"`, or a visible text label like the detail page's "Back to Jobs". | From the second audit |
| 4 | Low | **The error state has no retry and generic copy** (CO-JOB-E-02). "Unable to load job — Please try again later." with only "Go Back" (:60-76). The detail page says "Job not found" for the same failure. | Use one shared `JobLoadError` with retry for both the detail and edit pages. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 5 | High | **Eligibility-rule changes made in the edit stepper are silently discarded** (CO-JOB-E-B1). `EditJobPageClient.handleSubmit(values, _rules)` ignores the rules argument and sends only `buildUpdateJobPayload(values)` (job-edit-client.tsx:37-48). The detail page has its own rule add/delete (`useCreateJobRule`/`useDeleteJobRule`), but the edit stepper never calls them. Review shows the edited rules, and then they're lost. - Screenshot: n/a (requires a verified company with a job). | The rule changes are saved, as the step's copy promises: "Rules added here will be saved after the job is created" (step-rules.tsx:37). | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Not rendered. |
| Tablet 768×1024 | Not rendered. The same stepper as Create, which is clipped at 768 px (step 4 cut off; create tablet, [DS-16](../shared/app-shell.md)). Expect the same. |
| Mobile 390×844 | Not rendered. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Unnamed icon-only back button (CO-JOB-E-01). | :81-88 | Medium | `aria-label`. |
| Stepper form fields use `FormLabel` (step-basic-info.tsx:64+). OK. | source | — | — |

## Table, modal, sheet or page?

Page wizard with clickable steps.

## Data and images kept

Nothing is removed. All job fields, eligibility rules, the owner's note, resubmit.

## Field check

27 of the 37 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Progress; Engagement Details; Check the details before; Not specified; Duration amount; Unable to load company profile; Feature Locked; Reason.

## Components

- **Reuse as they are:** `StepperHeader`, `Form`, `Alert`

[Back to the index](../README.md)
