# Manage problem statements

| | |
|---|---|
| **Route** | `/dashboard/manage-problem-statements` |
| **Score today** | 7/10 |
| **How it was checked** | browser: mentor and company, then compared with the second audit you supplied |
| **Findings** | 1 high, 4 medium, 3 low |

Handles no access, failure and empty correctly. A good reference for the other management lists.

**Keep:** "Couldn't load problem statements" with Try Again, separate from the empty state.

**What makes this page its own:** Each statement shows its own small funnel, Trying then Submitted, so you know which one needs a nudge.

## Existing UI

**Page**

![Existing: Manage problem statements, page](../assets/existing/company_manage-problem-statements.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Manage problem statements](../assets/proposed/community_manage-problem-statements.light.webp)

### Dark theme

![Proposed, dark: Manage problem statements](../assets/proposed/community_manage-problem-statements.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No problem statements yet | Post one and learners can start working on it. | New Problem Statement |
| No access | Your company isn't verified yet | Only verified company owners and admins can post. | View application |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | The explanation for people without access comes only after opening the page from the menu. | [`manage-problem-statements-dashboard.tsx:195`](../../../src/features/problem-statements/components/manage-problem-statements-dashboard.tsx#L195) | Hide the item for roles that cannot use it. |
| 2 | Low | Two New Problem Statement buttons when empty. | [`manage-problem-statements-dashboard.tsx:108`](../../../src/features/problem-statements/components/manage-problem-statements-dashboard.tsx#L108) | Keep the one in the empty state. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | High | **Blocked company still gets a live toolbar and an active "New Problem Statement"** (MPS-01). The 403 is handled only in the content slot ([`manage-problem-statements-dashboard.tsx:192-197`](../../../src/features/problem-statements/components/manage-problem-statements-dashboard.tsx#L192)). The header CTA (`:131-136`) and the tabs, search, sort and view toggle (`:139-188`) render and respond regardless. The CTA opens the create form (`:241-249`), which an unverified company can't save. | On 403, render only the header (no CTA) plus a blocked panel. Or disable the CTA with a reason tooltip and hide the toolbar. Better still, have `CompanyStatusGuard` show its standard locked screen before the query runs, like the other company pages. | The cited code is unchanged |
| 4 | Medium | **Blocked state doesn't say *why you* or *what next*, and uses the 404 art** (MPS-02). "You can't manage problem statements. Only verified company owners and admins can create and manage problem statements." is rendered with `variant="not-found"` (the 404 illustration). There is no mention that this company is pending verification and no link to the company profile or verification status. | Copy like "Your company is awaiting verification. Problem statements unlock once a μLearn admin verifies {Company}. [View verification status]". Use a lock or permission illustration (add a `permission-denied` entry to `STATE_ILLUSTRATIONS`, as the registry comment suggests). | From the second audit |
| 5 | Medium | **Duplicate "Problem Statements" rows; active row hidden or clipped** (MPS-03). Main-section "Problem Statements" (learner board) and Company › Operations "Problem Statements" (this page) share the BookOpen icon and the same label ([DS-10](../shared/app-shell.md)). On this page, no highlighted row is visible at 1440×900 (the Company group is collapsed under the fold). At 768×1024 the active pill is half-hidden behind the sidebar footer. | Rename this row "Manage problem statements" (or "My problem statements") and give it a different icon. Scroll the active item into view on load. | From the second audit |
| 6 | Medium | **Company co-admins and company mentors are locked out by the route rule** (MPS-05). Other company pages are open to any signed-in user and gated client-side because "owners, accepted co-admins and company mentors all act for a company" ([`route-access.ts:285-292`](../../../src/lib/auth/route-access.ts#L285)). This route is `roles: [ADMIN, COMPANY]`, and only the owner holds `COMPANY`. The component also only queries when `isCompany` (`:68-70`). | Align with the company pages: `roles: []` + `useCompanyAccess` capability check. If co-admins genuinely shouldn't manage statements, at least hide the row and explain. | File changed since; recheck when you fix it |
| 7 | Low | **Tablet: toolbar breaks into three rows; view toggle stranded** (MPS-04). The toolbar only becomes a row at `lg` (`:139`). At 768px (with the 240px sidebar, [DS-16](../shared/app-shell.md)) the tabs, then search + sort, then the view toggle each take a row, and the toggle sits alone on the left. | Keep search + sort + toggle on one `flex-wrap` row with search `flex-1`, or move the toggle next to the tabs. | From the second audit |
| 8 | Low | **Learner XP bar on a company management page** (MPS-06). The topbar shows "lvl1 0/20" to the company account (see MENT-03 in [Mentor home and application](../mentor/home.md)). | Hide `GameProgressBar` for company actors. Show the company verification status chip instead. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Clean; toolbar on one row. |
| Tablet 768×1024 | Description wraps to 3 lines beside the CTA; toolbar in 3 rows (MPS-04). |
| Mobile 390×844 | Not captured for this route. Source: the toolbar stacks and the search is `w-full`; the table view needs a card fallback (grid view is the default, good). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Search placeholder-only ([DS-21](../shared/tables.md)) | Results JSON `unlabeled: Search problem statements…` | Medium | Label |
| Sort select has `aria-label="Sort by"` (good); view toggle naming not verified | :171 | — | Verify the toggle has `aria-pressed` + names |
| Dead controls on 403 are still focusable | MPS-01 | Medium | Remove or disable |
| 403 conveyed only by illustration + heading; no `role="alert"`/status | :192-197 | Low | Add `role="status"` to the blocked panel |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| New Problem Statement | Title, category, deadline, skills, description | One dialog, same five fields |

**Drawn above:** New Problem Statement.

## Table, modal, sheet or page?

**Table** in list view and **cards** in board view, as today. New Problem Statement is a **sheet**: nine fields.

## Data and images kept

Nothing is removed. All, Draft, Published and Unpublished filters, search, sort, board or table view, title, category, status, participants, deadline; form: posted by, title, category, deadline, skills, curated by, description.

## Field check

13 of the 20 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Sort by; You can; Layout; View details; Remove mentioned user; Community.

## Components

- **Reuse as they are:** `PageHeader`, `Table`, `Badge`, `Dialog`, `StateDisplay`

[Back to the index](../README.md)
