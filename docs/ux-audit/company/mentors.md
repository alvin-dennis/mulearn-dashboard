# Company mentors

| | |
|---|---|
| **Route** | `/dashboard/company/mentors` |
| **Score today** | 6/10 |
| **How it was checked** | browser: company, nominate dialog, then compared with the second audit you supplied |
| **Findings** | 2 high, 3 medium, 1 low |

Clear, with one real obstacle: you must already know the person's exact ID.

**What makes this page its own:** Your colleagues as faces with what they may do, so access is never a mystery.

## Existing UI

**Page**

![Existing: Company mentors, page](../assets/existing/company_company_mentors.webp)

**Nominate**

![Existing: Company mentors, nominate](../assets/existing/company_company_mentors.modal1.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Company mentors](../assets/proposed/company_mentors.light.webp)

### Dark theme

![Proposed, dark: Company mentors](../assets/proposed/company_mentors.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No mentors nominated yet | Suggest a colleague who already belongs to your company. | Nominate Mentor |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Nominating needs a typed muid, though a people search component exists. | [`nominate-mentor-modal.tsx`](../../../src/features/company-mentors/components/nominate-mentor-modal.tsx); seen | Use `MuidSearchInput`. |
| 2 | Medium | They must belong to the company, but that is checked only after sending. | Seen | Show the person's company next to their name. |
| 3 | Low | Help text wraps to one word on a second line. | Seen | Shorter sentence. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **The error replaces the entire page: no title, no reason, no action** (CO-MENT-01). `if (error) return <div …>Failed to load mentor nominations.</div>` (:72-78) runs before the header renders. | Always render the `PageHeader` ("Company mentors" + description + Nominate CTA). Render errors *inside* the content area with `StateDisplay`: locked for pending ("Nominate mentors after your company is verified", CTA disabled), and error with "Try again" for 5xx. | From the second audit |
| 5 | Medium | **Destructive styling for an expected state** (CO-MENT-02). A red border, a red tint and red text (`border-destructive bg-destructive/10 text-destructive`, :74) for "not available yet". | Use a neutral `StateDisplay`. Reserve red for failed user actions. | From the second audit |
| 6 | Medium | **No retry** (CO-MENT-03). Unlike Collaborations and Co-admins, there's no `refetch` button (:72-78). | Add "Try again" for retryable errors. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Only the red box. |
| Tablet 768×1024 | Same. |
| Mobile 390×844 | Same, full-width. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| No h1 and no headings in the error state. | Results `h1: 0` | High | Always render the header. |
| The error isn't announced (no `role="alert"` or `role="status"`). | :73-77 | Medium | Use `StateDisplay` with a live region. |
| The red text on a red tint wasn't measured. The Tailwind destructive on a 10% tint is likely just under 4.5:1. | :74 | Low | Needs further verification. Use the neutral style. |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Nominate Company Mentor | Typed muid and reason | Person search and reason |

**Drawn above:** Nominate Company Mentor; Arjun Mathew: scopes.

## Table, modal, sheet or page?

Paged **table** for mentors. Nominate stays a **dialog** (two fields).

## Data and images kept

Nothing is removed. Mentors with status and scopes, reject reason; nominate form: user muid, reason.

## Field check

7 of the 8 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** User MUID.

## Components

- **Reuse as they are:** `Table`, `Badge`, `Dialog`, `MuidSearchInput`, `StateDisplay`

[Back to the index](../README.md)
