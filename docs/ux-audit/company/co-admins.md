# Co-administrators

| | |
|---|---|
| **Route** | `/dashboard/company/admin` |
| **Score today** | 7/10 |
| **How it was checked** | browser: company, two dialogs, then compared with the second audit you supplied |
| **Findings** | 1 high, 3 medium, 2 low |

One of the better company pages. It says exactly what co-admins can and cannot do.

**Keep:** The permission sentence in the description.

**What makes this page its own:** Five seats drawn as five seats, so "how many can I still invite?" needs no reading.

## Existing UI

**Page**

![Existing: Co-administrators, page](../assets/existing/company_company_admin.webp)

**Invite**

![Existing: Co-administrators, invite](../assets/existing/company_company_admin.modal1.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Co-administrators](../assets/proposed/company_co-admins.light.webp)

### Dark theme

![Proposed, dark: Co-administrators](../assets/proposed/company_co-admins.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No co-admins yet | Share job postings, reviews and tasks with a colleague. | Invite co-admin |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | Three tall cards for three small numbers push the list down on a phone. | Seen at 390px. Also in the second audit (CO-ADM-04) | Smaller cards in one row. Show a single inline summary line ("2 co-admins · 1 pending · 2 seats left") or a 3-column compact strip on mobile. |
| 2 | Low | Two invite buttons when empty. | Seen | Keep the one in the empty state. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | High | **Pending verification is shown as a generic "couldn't load" error, while the invite CTA stays live** (CO-ADM-01). `GET company/admin-link/list/` returns 400 for an unverified company. The page shows "We couldn't load your co-admins. [Try again]" (:238). "Try again" can never succeed. "Invite co-admin" is enabled and opens a working dialog ("5 of 5 seats left"). | Render the shared `VerificationBanner` ([Company dashboard](../company/home.md)) and replace the list error with a `StateDisplay variant="locked"`: "Co-admins can be invited once your company is verified." Disable "Invite co-admin" with a tooltip. Or, if the backend allows invites while pending, fix the list endpoint. Keep "Try again" only for retryable errors (5xx and network). | From the second audit |
| 4 | Medium | **KPI tiles present computed zeros as facts when the data failed to load** (CO-ADM-02). `adminLinks` defaults to `[]` (:106) and the counts and seats are derived from it (:122-127) whether or not `isError` is set. The tiles show "0 · Can act for the company", "0 · Waiting for a response" and "5 of 5". The invite dialog repeats "5 of 5 seats left". | When `isError`, render the tiles as "—" with a muted "Unavailable" caption, or hide them. Apply the same rule to every `StatCard` fed by a failed query. | From the second audit |
| 5 | Medium | **The danger zone is as prominent as the primary action, and it's offered while the company is pending** (CO-ADM-03). "Deactivate company" is a solid red button. On mobile it's full-width and is the last, most prominent element. It's shown even though nothing else on the page works for a pending company. Deactivating cannot be undone by the owner ("Only a muLearn admin can reactivate it"). | Move the danger zone to a "Company settings" page (see [Company dashboard](../company/home.md)). Use an outline-destructive button. Require typing the company name in the confirmation. | From the second audit |
| 6 | Low | **Brand spelling "muLearn" in copy** (CO-ADM-05). The header copy says "run your company on muLearn" and the dialog says "muLearn ID", while the brand is "μLearn" (the same spelling issue noted in [DS-24](../shared/states.md)). | Use "μLearn" in prose and keep "muLearn ID" only if that is the official field name. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Clean. 3 KPI tiles in a row. |
| Tablet 768×1024 | It fits. Full sidebar ([DS-16](../shared/app-shell.md)), but no clipping on this page. |
| Mobile 390×844 | The CTA wraps under the copy and the tiles stack (CO-ADM-04). The full-width red Deactivate button is the last element (CO-ADM-03). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| The primary "Invite co-admin" is white on brand blue, 3.88:1 ([DS-18](../shared/buttons-and-colour.md)). | Screenshot | Medium | Use the darker brand token. |
| The KPI tile icons sit in purple/blue/green tiles whose colours carry no meaning ([DS-13](../shared/design-direction.md)). | Screenshot | Low | Use neutral icon tiles. Keep the icons `aria-hidden`. |
| No automated issues (`unnamed` / `unlabeled` empty). The dialog field has a visible label. | results-company.json | — | — |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Invite co-admin | Person search | Keep |
| Revoke / Remove | Confirm | Name the person |

**Drawn above:** Invite a co-admin.

## Table, modal, sheet or page?

**Table**. Invite is a **dialog**; revoke uses `ConfirmDialog`.

## Data and images kept

Nothing is removed. Co-admins, pending invites, seats left; Member, Status, Invited by, Invited; cancel invite, remove, leave; deactivate company.

## Field check

17 of the 18 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** All.

## Components

- **Reuse as they are:** `StatCard`, `Table`, `Dialog`, `MuidSearchInput`, `ConfirmDialog`, `QueryErrorState`

[Back to the index](../README.md)
