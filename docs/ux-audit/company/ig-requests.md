# Interest group requests

| | |
|---|---|
| **Route** | `/dashboard/company/ig-requests` |
| **Score today** | 5/10 |
| **How it was checked** | browser: company, request wizard, then compared with the second audit you supplied |
| **Findings** | 2 high, 5 medium, 1 low |

The one company list with a bare table and "No data to display".

**What makes this page its own:** Proposing a group feels like naming one: icon, name and cluster build a real tile as you type.

## Existing UI

**Page**

![Existing: Interest group requests, page](../assets/existing/company_company_ig-requests.webp)

**Request**

![Existing: Interest group requests, request](../assets/existing/company_company_ig-requests.modal1.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Interest group requests](../assets/proposed/company_ig-requests.light.webp)

### Dark theme

![Proposed, dark: Interest group requests](../assets/proposed/company_ig-requests.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No requests yet | Can't find a group for your craft? Propose one. | Request New IG |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Empty and failed look the same. | [`ig-requests-page.tsx`](../../../src/features/ig-requests/components/ig-requests-page.tsx) | `StateDisplay` and `QueryErrorState`. |
| 2 | Medium | Focus lands on a step icon in the wizard. | Seen | Focus Name. |
| 3 | Medium | "Icon: Emoji or short string" is a developer hint. | Seen | "Icon (optional): one emoji". |
| 4 | Low | Filters look like primary buttons and are cut off on a phone. | Seen | `Tabs`. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | High | **A 403 is rendered as an empty table** (CO-IGR-01). `useIGRequestsList` errors are not read anywhere in the page. The table shows "No data to display" ([DS-19](../shared/states.md), [DS-21](../shared/tables.md) / Table.tsx). | Handle `isError`. For 403 or pending, show the shared locked state ("IG requests open once your company is verified"). For other errors, show a retry. | From the second audit |
| 6 | Medium | **Status filter pills: colour-only selection and a different pattern from sibling pages** (CO-IGR-02). The selected state is shown only by `variant="default"` vs `"outline"` (:96). There is no `aria-pressed` or `role="tab"`. The outline pills use blue text on white at 3.53:1 ([DS-18](../shared/buttons-and-colour.md)). At 390 px the pill row is clipped at "C…" with a hidden scrollbar (`scrollbar-none`, :91). | Use the shared `Tabs` (as on Collaborations), or a `ToggleGroup type="single"` that exposes `aria-pressed`. Wrap the pills on mobile. | From the second audit |
| 7 | Medium | **Double-boxed toolbar, and the table is unusable on mobile** (CO-IGR-03). `TableTop` renders a bordered box inside another bordered container (:107-118). Rows-per-page sits next to search. At 390 px the table shows SL.NO / Name / Code / Category and clips Status, Created and Requested By with no scroll affordance ([DS-14](../shared/tables.md), [DS-01](../shared/design-direction.md)). | Below `md`, render requests as a list of cards (name, status badge, created date, cancel action). Move rows-per-page next to pagination. Drop the inner box. | From the second audit |
| 8 | Medium | **"Request New IG" stays enabled for an unverified company, and the page overlaps IG Sponsorship** (CO-IGR-04). The CTA is enabled. Creating an IG and sponsoring an IG live on two pages in two different nav subgroups. | Disable the CTA while pending. Merge into a "Partnerships → Interest groups" page with tabs "Sponsorships · Requests" ([Company dashboard](../company/home.md)). | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Fits. The sparse table header is wide. |
| Tablet 768×1024 | Fits. The table is narrow beside the full sidebar ([DS-16](../shared/app-shell.md)). |
| Mobile 390×844 | Pills are clipped, the toolbar is double-boxed, and table columns are clipped (CO-IGR-02/03). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| 3 icon-only sort buttons have no name or `aria-sort` ([DS-21](../shared/tables.md)). | Results `unnamed` ×3 | Medium | Apply the shared Thead fix. |
| The search input has only a placeholder ("Search requests...") ([DS-21](../shared/tables.md)). | Results `unlabeled` | High | Add `aria-label` or a visible label in `SearchBar`. |
| The filter pills have no `aria-pressed` (CO-IGR-02). | :94-105 | Medium | Use `ToggleGroup` or `Tabs`. |
| The legacy `Modal` is used for cancel (no pending state, generic copy; DS-NOTES). | :191-205 | Low | Use `ConfirmDialog`. |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Request New IG | Basic, Details, Review | One dialog, same fields |

**Drawn above:** Request New Interest Group; Request New IG: optional details.

## Table, modal, sheet or page?

Paged **table**. The request form is a **sheet** with the optional fields folded.

## Data and images kept

Nothing is removed. Five status filters, search, and Name, Code, Category, Status, Created, Requested By; form: name, code, category, icon, about, prerequisites, career opportunities, resource link, top blogs, people to follow, leads, mentors, think tank link, office hours.

## Field check

30 of the 32 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** IG request progress; Progress.

## Components

- **Reuse as they are:** `Tabs`, `Table`, `SearchBar`, `Badge`, `Dialog`, `StateDisplay`, `QueryErrorState`

[Back to the index](../README.md)
