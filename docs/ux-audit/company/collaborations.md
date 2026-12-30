# Collaborations

| | |
|---|---|
| **Route** | `/dashboard/company/collaborations` |
| **Score today** | 7/10 |
| **How it was checked** | browser: company, create dialog, then compared with the second audit you supplied |
| **Findings** | 1 high, 3 medium, 2 low |

Clear words and sensible defaults.

**What makes this page its own:** Four kinds of partnership, drawn as four cards to pick from; replies come back on the same row.

## Existing UI

**Page**

![Existing: Collaborations, page](../assets/existing/company_company_collaborations.webp)

**New**

![Existing: Collaborations, new](../assets/existing/company_company_collaborations.modal1.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Collaborations](../assets/proposed/company_collaborations.light.webp)

### Dark theme

![Proposed, dark: Collaborations](../assets/proposed/company_collaborations.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No collaborations yet | Post your first and reach campuses and groups. | New collaboration |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | Three nested boxes around one empty state. | Seen | One. |
| 2 | Low | "Direct invites wait for that campus or IG to respond" is hidden in a paragraph. | Seen | Show it under the invite field. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | High | **Generic "couldn't load" error while the create flow stays fully open for an unverified company** (CO-COL-01). `GET company/collaborations/` returns 400. The page shows "We couldn't load these collaborations. [Try again]" (:108-120). "New collaboration" opens the full form, which the backend will presumably reject only after the user has written a title and description. | Show the shared `VerificationBanner`, a locked `StateDisplay` in the list ("You can post collaborations once your company is verified") and a disabled CTA with a tooltip. | From the second audit |
| 4 | Medium | **The overview and the page promise different things** (CO-COL-02). The overview card ([`page.tsx:84-90`](../../../src/app/%28dashboard%29/dashboard/company/page.tsx#L84)) talks about "other industry organizations … cross-company task sponsorships". The page and dialog are about campuses and interest groups only. | Fix the card copy ("Co-host events, sponsor IGs and partner with campuses"), ideally by generating it from the same source as the page description. | The cited code is unchanged |
| 5 | Medium | **Two ways to sponsor an interest group** (CO-COL-03). The dialog has an "IG Sponsorship — Back an interest group's learning activities" type. The workspace also has a dedicated IG Sponsorships page with its own "Sponsor this Interest Group" request flow, and an IG Requests page. | Merge the two under a "Partnerships" section ([Company dashboard](../company/home.md)). Either make IG sponsorship a collaboration type only, or have the type link to the sponsorship flow. | From the second audit |
| 6 | Low | **Card heading repeats the tab, and the box is nested twice** (CO-COL-04). The selected tab "Your posts" is followed by a card titled "Your posts", whose content is a dashed box: three nested frames. | Drop the card chrome inside `TabsContent`. Keep the explanatory sentence as muted text under the tabs. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Fine. |
| Tablet 768×1024 | Fits. The header description wraps beside the CTA. Full sidebar ([DS-16](../shared/app-shell.md)). |
| Mobile 390×844 | Fits. The CTA stacks below the header. Dialog on mobile not captured. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Primary CTA and selected-tab colours ([DS-18](../shared/buttons-and-colour.md)). | Screenshot | Medium | Use the darker brand token. |
| The dialog radio cards look like proper radios (visible circle and label). The "Invite a specific campus" toggle is a switch row. Its labelling was not inspected in the DOM. | Screenshot | — | Needs further verification. |
| No automated issues on the page. | results-company.json | — | — |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| New collaboration | Title, message, optional invite | Keep |
| Close / withdraw a post | Confirm | Name the post |

**Drawn above:** New collaboration; Audience picker.

## Table, modal, sheet or page?

Paged **table** for your posts, **cards** for open posts. Create is a **dialog**.

## Data and images kept

Nothing is removed. Your posts, Open posts; Collaboration, Audience, Status, Posted; form: type, title, description, invite a campus or group.

## Field check

19 of the 20 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Add a title.

## Components

- **Reuse as they are:** `Tabs`, `Table`, `Badge`, `Dialog`, `Combobox`, `ConfirmDialog`

[Back to the index](../README.md)
