# Company profile

| | |
|---|---|
| **Route** | `/dashboard/profile (company)`, `/dashboard/company/profile` |
| **Score today** | 2/10 |
| **How it was checked** | browser: company (the page crashed); working layout from code |
| **Findings** | 1 critical, 1 high, 2 medium |

The account's own profile cannot open, because its logo address is on a host the app does not allow. Any company can hit this at sign-up.

**What makes this page its own:** The same page learners see, with your edit tools in one side column instead of scattered across it.

## Existing UI

**Crash**

![Existing: Company profile, crash](../assets/existing/company_profile.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Company profile](../assets/proposed/company_profile.light.webp)

### Dark theme

![Proposed, dark: Company profile](../assets/proposed/company_profile.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Unfinished profile | Your profile is 45% complete | Complete profiles get more applicants. | Edit Profile |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Critical | A logo on any other site replaces the page with "Something went wrong". Try Again cannot fix it. | Seen; [`company-profile-header.tsx:91`](../../../src/features/company-jobs/components/profile/company-profile-header.tsx#L91) | Fall back to initials. |
| 2 | High | Registration and Edit accept any web address as a logo. | [`register-role-details.tsx:1862`](../../../src/features/auth/components/register-role-details.tsx#L1862) | Upload through `ImageUpload`. |
| 3 | Medium | "Member Since" can appear twice. | [`company-credibility-section.tsx:92`](../../../src/features/company-jobs/components/profile/company-credibility-section.tsx#L92) | Show it once. |
| 4 | Medium | Deactivate company uses the trash icon with one click. | [`company-profile-page.tsx:199`](../../../src/features/company-jobs/components/profile/company-profile-page.tsx#L199) | Name the company and what happens to open jobs. |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Deactivate company | Single confirm | Names the company, lists effects, labelled button |

## Table, modal, sheet or page?

Page with a side column. Deactivate uses `ConfirmDialog`. Open roles are a short **list**.

## Data and images kept

Nothing is removed. Logo, name, verification, website, LinkedIn, description, credibility numbers, average rating, culture, tech stack, perks, open roles, hire testimonials, completeness, quick actions, share, deactivate.

## Field check

28 of the 181 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built (most belong to another role's version of this shared page, which has its own doc):** Please try again later; Pending Verification; Delete; Delete Project; Projects (; Discard; Project Details; Title; Description; Visibility; Draft — only you can see; Published — visible on profile; Archived — hidden, kept for reference; Media & Links; Logo; Team Members; Current Members; Team members can be added after saving; Review & Submit; Description Preview; Step; Your project; Searching; Screenshots; Links; Built With; Makers; Upvote; Sign in to leave a comment; Creator; Project options; Profile QR Code; Your profile is private; Profile Link; Basic Details; Karma History; Mu Voyage; Achievements; Badges; Projects; Total Karma; Global Rank; Current Level; On Fire; Charged Up; Needs a Spark; Grit Meter; Account Settings; Edit social links; Cancel; Save; Connect with me; Public Profile; Open to Work; Open to Gigs; Profile Settings; Mentor View; Level progress; Mine Left; Awarded for; and 93 more.

## Components

- **Reuse as they are:** `Card`, `Avatar`, `Badge`, `StatCard`, `ConfirmDialog`, `Button`
- **New shared component:** `RemoteImage` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
