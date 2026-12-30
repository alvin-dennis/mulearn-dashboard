# Interest group sponsorships

| | |
|---|---|
| **Route** | `/dashboard/company/ig-sponsorship` |
| **Score today** | 4/10 |
| **How it was checked** | browser: company, sponsor dialog, then compared with the second audit you supplied |
| **Findings** | 2 high, 5 medium, 1 low |

Not sponsoring a group is shown as a red error, and you must pick groups one by one to learn anything.

**What makes this page its own:** The group you sponsor stands with its character and its numbers, like a team shirt with your logo.

## Existing UI

**Page**

![Existing: Interest group sponsorships, page](../assets/existing/company_company_ig-sponsorship.webp)

**Request**

![Existing: Interest group sponsorships, request](../assets/existing/company_company_ig-sponsorship.modal1.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Interest group sponsorships](../assets/proposed/company_ig-sponsorship.light.webp)

### Dark theme

![Proposed, dark: Interest group sponsorships](../assets/proposed/company_ig-sponsorship.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Not sponsoring | You don't sponsor this group yet | Sponsors see learner engagement. An admin reviews each request. | Sponsor this group |
| Waiting | Your request is being reviewed | You'll get a notification when an admin decides. | none |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | "Sponsorship Required" in red is the normal starting state. | Seen | A neutral state that explains sponsoring. |
| 2 | Medium | "Sponsor this Interest Group" in the header does not say which group. | Seen | "Sponsor Civil", beside the selector. |
| 3 | Medium | "Select Domain Interest Group" and "specialized learning tracks" are jargon. | Seen | "Choose an interest group". |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **A misleading, contradictory error tells the owner they aren't the owner** (CO-IGS-01). The metrics 400 shows as `Alert variant="destructive"` titled **"Sponsorship Required"**, with the backend message "You must be the company owner or an accepted co-admin." (:153-160). The title implies "you haven't sponsored this IG". The body implies "you lack permission". The real reason is pending verification. | Show the shared `VerificationBanner`. Map error causes in the client: pending → locked state; not sponsored → a neutral "You don't sponsor Civil yet" with the CTA inline; permission → the permission message. Don't use a generic title over raw backend text. | From the second audit |
| 5 | Medium | **"Not sponsored" is treated as an error** (CO-IGS-02). Even for a verified company, any metrics error, including the expected "This Interest Group is not sponsored by your company" fallback, renders in destructive red (:153-160). | Show a neutral `StateDisplay` with a preview of public IG stats (members, activity) and the sponsor CTA in context. | From the second audit |
| 6 | Medium | **A preselected IG drives both the metrics and the primary CTA** (CO-IGS-03). `selectedIgId` defaults to `igList[0]` (:46-50). The header CTA "Sponsor this Interest Group" acts on whatever is selected. It sits about 900 px from the selector at desktop, and above it on mobile. | Start with no selection and a list or grid of IGs (name, members, sponsored-by badge). Put "Request sponsorship" on each IG row or on the IG detail card, not in the page header. | From the second audit |
| 7 | Medium | **No view of the company's own sponsorships or requests** (CO-IGS-04). After submitting, the only feedback is a toast ("Awaiting admin approval", :72). The page has no "Your sponsorships / Pending requests" list. | Add a "Your sponsorships" section with status badges. Combine with IG requests in one Partnerships page ([Company dashboard](../company/home.md)). | From the second audit |
| 8 | Low | **A whole card for one select** (CO-IGS-05). "Select Domain Interest Group" plus a description wraps one `Select`. On mobile it takes about 190 px. | See CO-IGS-03 (list-first layout). | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | The CTA is far from the selector (CO-IGS-03). |
| Tablet 768×1024 | Fits. |
| Mobile 390×844 | The CTA is full-width above the selector, so it reads as "sponsor" before "choose". |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| The error alert is red text on a white/pink tint. Contrast not measured. | Screenshot | Low | Needs further verification. Use the neutral variant (CO-IGS-02). |
| The IG `Select` is labelled (`aria-label="Interest group"`) as well as having the visible card title. OK. | :131 | — | — |
| Primary CTA contrast ([DS-18](../shared/buttons-and-colour.md)). | Screenshot | Medium | Use the darker brand token. |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Sponsor Interest Group | "Submit a sponsorship request for Civil?" | Keep; say when a reply comes |

**Drawn above:** Sponsor Data Science?; Sponsor another group.

## Table, modal, sheet or page?

Page with a selector. Request uses `ConfirmDialog`.

## Data and images kept

Nothing is removed. Interest group selector, sponsorship state, total members, active tasks, task completions (30 days), sessions (30 days), sponsor request.

## Field check

9 of the 9 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `PageHeader`, `Combobox`, `StatCard`, `StateDisplay`, `ConfirmDialog`

[Back to the index](../README.md)
