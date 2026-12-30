# Edit company profile

| | |
|---|---|
| **Route** | `/dashboard/company/profile/edit` |
| **Score today** | 6/10 |
| **How it was checked** | browser: company, then compared with the second audit you supplied |
| **Findings** | 5 high, 8 medium, 1 low |

Clear steps and good labels. A few counts and rules are off.

**What makes this page its own:** Five sections you can open in any order, with a live preview of the card learners will see.

## Existing UI

**Page**

![Existing: Edit company profile, page](../assets/existing/company_company_profile_edit.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Edit company profile](../assets/proposed/company_profile-edit.light.webp)

### Dark theme

![Proposed, dark: Edit company profile](../assets/proposed/company_profile-edit.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Old founded year | This year isn't valid | Use four digits between 1900 and 2026. | Fix it |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | The subtitle says "4 sections" and the stepper shows five. | Seen | "Five sections". |
| 2 | Medium | Founded Year accepts "10". | Seen | Four digits, 1800 to this year. |
| 3 | Medium | Company Size is a native select beside custom ones. | Seen | `Select`. |
| 4 | Medium | To fix one field you walk through all five steps. | Seen | Clickable steps and Save on each. |
| 5 | Low | On a phone the fifth step is cut off. | Seen at 390px | "Step 1 of 5" plus a progress line. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 6 | High | **The edit form diverges from the registration wizard: fields missing, widgets changed, steps renamed** (CO-PROF-01). See the table above. `profileEditSchema` (schemas/index.ts:19-118) has no `short_pitch`, logo, workplace photos, country, state or district. Industry becomes free text. The step names differ ("Legal Info" vs "Legal", "Details" vs part of "Basic Info", "Media" vs nothing). | One shared `CompanyProfileForm` schema and field set, used by both the wizard and edit. Edit renders it as a sectioned single page (see §7). | From the second audit |
| 7 | High | **Pending companies are sent here to "Update Company Registration" but can't change the verification document** (CO-PROF-02). The lock overlay CTA (company-status-guard.tsx:99-104) and the rejected-notification link land here. "Verification Document URL" is `disabled` with "Document URL (cannot be changed)" (step-legal.tsx:61-74), and `updateCompanyProfile` strips `verification_document_url` from the payload (api:14-15). | Allow editing the document link while `status ∈ {pending, rejected}`, with the wizard's guidance text ("set sharing to 'Anyone with the link can view'"). Lock it only after verification. | From the second audit |
| 8 | High | **Field labels are not associated with their inputs** (CO-PROF-03). Labels are `<p>` elements (step-basic-info.tsx:41-43, :63, :82, :89, :109, …). The automated check reports **6 unlabeled controls on step 1** (Company Name, Description, Industry, Size, Founded Year, Location). The required asterisk is visual only. | Use `Label htmlFor` + `id`, or the shadcn `FormField`/`FormLabel` pattern already used by the job stepper. Add `aria-required` and `aria-describedby` for the errors. | From the second audit |
| 9 | High | **Stepper clipped at tablet and mobile** (CO-PROF-04). At 768 px the 5th step ("Review & Save") is cut off at the right edge ([DS-16](../shared/app-shell.md)). At 390 px the compact chip strip shows "1 Basic Info · 2 Contact · 3 Legal · 4 Culture · 5 Re…", clipped with a hidden scrollbar ([DS-01](../shared/design-direction.md)). The shared `StepperHeader` switches layouts at `sm` (stepper-header.tsx:51, :135). | Raise the compact breakpoint to `lg`, and on mobile show only "Step 1 of 5 · Basic Info" plus the progress bar (drop the chip strip). This also fixes [Create job](../company/job-create.md). | From the second audit |
| 10 | Medium | **Back and Cancel leave the company workspace, and the back arrow is unnamed** (CO-PROF-05). Both go to `/dashboard/profile` (the personal profile page). The back arrow is an icon-only link with no name (automated: `a /dashboard/profile` unnamed). | Return to the referring company page (or the company overview). Add `aria-label="Back"`. | From the second audit |
| 11 | Medium | **Saving silently re-submits the registration, and the copy says "4 sections"** (CO-PROF-06). For `pending`, the last button says "Save Profile" (profile-stepper.tsx:129-131), but the API path re-submits the registration (api:17-32). Only `rejected` says "Resubmit". The subtitle says "4 sections" with 5 steps (:47). | For pending, label the button "Save and update registration" with a note: "Your changes go to the verification team." Fix the subtitle, or drop it. | From the second audit |
| 12 | Medium | **Not reachable from the company workspace navigation** (CO-PROF-07). No sidebar row or overview card links here. Links exist only in the lock overlay, the profile page header and notifications (grep `company/profile/edit`). | Add "Company profile" under "Company settings" ([Company dashboard](../company/home.md)). | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 13 | High | **A founded year accepted at registration blocks the edit form at step 1** (CO-PROF-B1). Step 1 shows "Must be 1800 or later" (schemas/index.ts:42-48) and the stepper won't advance. "Going forward validates all intermediate steps" (use-profile-stepper.ts:110-112), so the user can't jump to Legal or Culture either. The user came to change something else and is forced to fix a field they may not recognise. | Either the wizard rejects an implausible year, or edit lets the user continue. | From the second audit |
| 14 | Medium | **Pending and rejected companies can't clear an optional field** (CO-PROF-B2). For `pending`/`rejected`, `updateCompanyProfile` drops every `undefined`/`null`/`""` value before sending (company-profile.api.ts:17-23), so the old value stays. A success toast still appears. - Screenshot: n/a (not saved, per the audit rules). | The website is removed. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Fits. A 2-column grid for the secondary fields. |
| Tablet 768×1024 | Stepper step 5 clipped (CO-PROF-04). Placeholder and value truncated in the 2-column fields ("e.g. Software, FinTech, EdTe…", "UX Audit Test Company (ficti…"). |
| Mobile 390×844 | A compact chip strip, clipped. Single-column fields. The footer stays in flow (not sticky), so on long steps Next is far below. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| 6 inputs without labels (CO-PROF-03). | Results `unlabeled` | High | `Label htmlFor` / `FormLabel`. |
| Unnamed icon-only back link. | Results `unnamed` | Medium | `aria-label`. |
| Errors aren't linked to fields (`<p class="text-destructive">` without `aria-describedby`). | step-basic-info.tsx:51-53 | Medium | `aria-invalid` + `aria-describedby`. |
| The stepper uses `ariaLabel="Company profile edit progress"` (profile-stepper.tsx:78). Good. Clickable steps. | source | — | — |
| "Next" is white on brand blue ([DS-18](../shared/buttons-and-colour.md)). | Screenshot | Medium | Use the darker brand token. |

## Table, modal, sheet or page?

Page wizard, five steps. Sections can be opened in any order when editing.

## Data and images kept

Nothing is removed. Basic (logo, name, description, industry, size, founded year, location), Contact (email, website, LinkedIn), Legal (legal name, registration number, tax ID, document), Culture (remote policy, culture, tech stack, perks), Review.

## Field check

23 of the 30 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Company profile edit progress; Go to previous step; Registration No; Verification Doc; Document URL (cannot be changed); Progress; Step.

## Components

- **Reuse as they are:** `StepperHeader`, `Form`, `Input`, `Select`, `Textarea`, `ImageUpload`

[Back to the index](../README.md)
