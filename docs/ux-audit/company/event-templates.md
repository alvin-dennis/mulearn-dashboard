# Event templates

| | |
|---|---|
| **Route** | `/dashboard/company/event-templates` |
| **Score today** | 6/10 |
| **How it was checked** | browser: company, create dialog, then compared with the second audit you supplied |
| **Findings** | 2 high, 4 medium, 1 low |

Simple and clear. It never says how a template becomes an event.

**What makes this page its own:** Formats look like covers on a shelf: pick one, change the date, done.

## Existing UI

**Page**

![Existing: Event templates, page](../assets/existing/company_company_event-templates.webp)

**Create**

![Existing: Event templates, create](../assets/existing/company_company_event-templates.modal1.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Event templates](../assets/proposed/company_event-templates.light.webp)

### Dark theme

![Proposed, dark: Event templates](../assets/proposed/company_event-templates.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No event templates yet | Save a format once and reuse it. | Create Event Template |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | No visible way to use a template once saved. | app/(dashboard)/dashboard/company/event-templates | A Use template action that opens Create Event. |
| 2 | Medium | "Standardize your organization's recurrent technical event workshops." | Seen | "Save an event format once and reuse it." |
| 3 | Medium | Missing fields are reported in a toast. | [`company-templates-client.tsx:64`](../../../src/features/company-jobs/components/templates/company-templates-client.tsx#L64) | Show the error at the field. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **A failed request is shown as "No Event Templates Yet" with a Create CTA** (CO-TPL-01). `useQuery` returns `data = []` on error. The page has no `isError` branch (:45, :213-221), so the 400 renders as the normal empty state ([DS-19](../shared/states.md)). The CTA then leads to a create request that will fail with the toast "Failed to create event template." (:81). | Read `isError` and render `StateDisplay variant="error"` with retry. For the pending state, show the shared `VerificationBanner` and a locked state, and disable the CTA. | From the second audit |
| 5 | Medium | **Purpose and relationship to events are unclear** (CO-TPL-02). Templates live in the Company group. Events ("Manage Events") live under the *Management* group. Nothing on this page explains where a template is used, or links to events. The copy differs between the overview card and the page (see §2). | Make templates a tab of the company Events page ("Events · Templates"), with "Use template" on each card that pre-fills the event form ([Company dashboard](../company/home.md)). | File changed since; recheck when you fix it |
| 6 | Medium | **Validation and errors via toast only** (CO-TPL-04). A missing title or description triggers `toast.error("Please provide an event title and description.")` (:64) instead of inline field errors ([DS-15](../shared/forms.md)). | Use `react-hook-form` + zod with `FormMessage` per field, as the job stepper does. | From the second audit |
| 7 | Low | **Duplicate CTAs and a learner-themed illustration** (CO-TPL-03). The header CTA and the empty-state CTA are identical. The illustration shows a student searching, which is off-tone for a company workspace. | Hide the header CTA while the list is empty, or keep only the header CTA. Use a neutral icon empty state. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Fine. |
| Tablet 768×1024 | Fits. |
| Mobile 390×844 | Fits. The empty state is centred. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Toast-only validation (CO-TPL-04). | :64 | Medium | Inline errors. |
| The outline CTA uses blue text on white at 3.53:1 ([DS-18](../shared/buttons-and-colour.md)). | Screenshot | Medium | Use the darker brand token. |
| No automated issues. | results-company.json | — | — |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Create Event Template | Title, type, mode, duration, description | Keep; full-width selects |
| Delete template | Confirm | Name the template |

**Drawn above:** Create Event Template.

## Table, modal, sheet or page?

**Cards**: a dozen at most, chosen by look and length. Create stays a **dialog**: five fields.

## Data and images kept

Nothing is removed. Templates with title, type, mode, duration, description; use, create and delete.

## Field check

16 of the 17 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Delete this template?.

## Components

- **Reuse as they are:** `Table`, `Dialog`, `Select`, `ConfirmDialog`, `StateDisplay`

[Back to the index](../README.md)
