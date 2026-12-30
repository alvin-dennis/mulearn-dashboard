# Create job

| | |
|---|---|
| **Route** | `/dashboard/company/jobs/create` |
| **Score today** | 7/10 |
| **How it was checked** | browser: company, then compared with the second audit you supplied |
| **Findings** | 1 high, 4 medium, 1 low |

Among the better forms: short steps, plain hints, examples in each field.

**Keep:** "What's the role, where is it, and what does it pay?"

**What makes this page its own:** You write on the left; the learner's job card builds itself on the right.

## Existing UI

**Page**

![Existing: Create job, page](../assets/existing/company_company_jobs_create.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Create job](../assets/proposed/company_job-create.light.webp)

### Dark theme

![Proposed, dark: Create job](../assets/proposed/company_job-create.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | "4 easy steps" promises rather than informs. | Seen | "Takes about 3 minutes. You can edit it later." |
| 2 | Medium | Job Type shrinks to its text. | Seen | Full width. |
| 3 | Low | Pay is free text for some types and a number for others. | [`step-basic-info.tsx:161`](../../../src/features/company-jobs/components/job-stepper/step-basic-info.tsx#L161) | Show the expected format under each. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **The stepper header is clipped at tablet width** (CO-JOB-N-01). With the 240 px sidebar ([DS-16](../shared/app-shell.md)), the 4-step header overflows: "4 Review & Submit" is cut off at the right edge. The automated `wide` result reports stepper buttons ending at x = 854 > 768. | Below `lg`, use the shared `StepperHeader`'s compact mobile mode ("Step 1 of 5 · Basic Info" plus progress bar, visible on the profile stepper at 390 px), raising its breakpoint from `sm` to `lg`. Or collapse labels to numbers only under 900 px. | From the second audit |
| 5 | Medium | **"Create job" is offered, then locked after navigation** (CO-JOB-N-02). The Jobs header's "Create job" button (blurred, but reachable from the overview cards or a direct link) leads to a page that's fully locked. | With the shared `VerificationBanner`, disable "Create job" everywhere while pending. Keep the guard as a fallback for direct URLs. | From the second audit |
| 6 | Medium | **The rendered form behind the overlay is live and unnamed** (CO-JOB-N-03). The automated check reports an **unnamed button**, which is the icon-only back arrow (jobs-create-client.tsx:55-62, no `aria-label`), and an unlabeled `select`. The latter is most likely the Radix `Select`'s hidden native select (**Needs further verification**). Both sit inside the blurred, non-`inert` children ([Company jobs](../company/jobs.md)). | Add `aria-label="Back to jobs"`. Make the locked children `inert`. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | The stepper fits. The overlay is centred. |
| Tablet 768×1024 | The stepper is clipped (CO-JOB-N-01). |
| Mobile 390×844 | The overlay fits. The stepper's mobile layout can't be seen behind the overlay. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Unnamed icon-only back button. | Results `unnamed` | Medium | `aria-label`. |
| Possibly an unlabeled native select (Radix hidden select?). | Results `unlabeled` | Low | Verify. If it's real, link it with `FormLabel`. |
| The step fields use `FormLabel` + `FormMessage` (step-basic-info.tsx:64-180). Good. | source | — | — |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Add Eligibility Rule | Rule type, then value | Keep; show the rule as a sentence |

**Drawn above:** Add Eligibility Rule.

## Table, modal, sheet or page?

Page wizard. Adding a rule is a **dialog**.

## Data and images kept

Nothing is removed. Basic Info (title, type, location, salary, hourly rate or stipend), Requirements (experience, description, deadline, duration, certificate, deliverables), Eligibility Rules, Review & Submit.

## Field check

24 of the 36 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Progress; Basic Information; Role Details; Check the details before; Not specified; Experience Required; Unable to load company profile; Feature Locked; Reason.

## Components

- **Reuse as they are:** `StepperHeader`, `Form`, `Select`, `MarkdownEditor`, `Dialog`

[Back to the index](../README.md)
