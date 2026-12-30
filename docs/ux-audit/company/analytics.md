# Company analytics

| | |
|---|---|
| **Route** | `/dashboard/company/analytics` |
| **Score today** | 2/10 |
| **How it was checked** | browser: company (the page crashed); working layout from code, then compared with the second audit you supplied |
| **Findings** | 1 critical, 2 high, 2 medium, 3 low |

The whole page is lost because of the logo in its corner.

**What makes this page its own:** The hiring funnel is drawn as a funnel, and each of the six views answers one question.

## Existing UI

**Crash**

![Existing: Company analytics, crash](../assets/existing/company_company_analytics.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Company analytics](../assets/proposed/company_analytics.light.webp)

### Dark theme

![Proposed, dark: Company analytics](../assets/proposed/company_analytics.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No data | Numbers appear after your first applicant | Post a job to start. | Post a Job |
| Not verified | Analytics open after verification | Sign in with a verified company profile. | View application |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Critical | An external logo address crashes the page. | Seen; [`company-analytics-client.tsx:345`](../../../src/app/%28dashboard%29/dashboard/company/analytics/company-analytics-client.tsx#L345) | Initials when the image cannot load. |
| 2 | High | "This has been logged for investigation. Try Again" is false comfort: retry cannot work. | Seen | Say what failed and link to Edit Profile. |
| 3 | Medium | When data is empty, show the funnel labels with zeros instead of empty charts. | Code review | Bars with numbers. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **The tab strip is clipped at tablet and mobile, with no scroll affordance** (CO-AN-02). The 6 tabs sit in `scrollbar-none overflow-x-auto` (:188). At 768 px "Task Ana…" is cut off. At 390 px only "Dashboard Summary", "Gig Performance" and "Job Enga…" are visible. There is no fade, arrow or scrollbar ([DS-01](../shared/design-direction.md), [DS-16](../shared/app-shell.md)). | Below `md`, replace the strip with a `Select` ("View: Dashboard summary ▾"). At tablet, wrap the tabs onto 2 lines or add edge fades with scroll buttons. Also cut the tabs to 4 (merge Gig Performance into Job Engagement, and move Talent Pool Insights to the Talent Pool page). | From the second audit |
| 5 | Medium | **Pending verification shows as "Failed to load … contact an administrator"** (CO-AN-01). `GET company/home-summary/?period=30d` returns 400. The page shows "Failed to load summary analytics. Please try again. Contact an administrator if this persists." with "Try again" (:304-307, :83-96). | Show the shared `VerificationBanner` and a single locked state for the whole page ("Analytics appear once your company is verified and has its first job or task"), instead of 6 tab-level errors. | From the second audit |
| 6 | Low | **A whole card for a single period filter** (CO-AN-03). "Dashboard Summary Filters / Adjust the period to view delta comparison statistics" is a full `Card` (about 105 px desktop, 230 px mobile) around one `Select` and an icon-only refresh button (:270-298). "Delta comparison statistics" is jargon. | Put the period `Select` on the right of the tab row (or in the PageHeader actions) with a visible label "Period". Drop the refresh button, because react-query refetches on focus, or show "Updated 2 min ago". | From the second audit |
| 7 | Low | **Tab state not in the URL, and terminology drift** (CO-AN-04). `activeTab` is local state, so a refresh or a shared link always opens "Dashboard Summary". "Gig Performance" vs "Jobs" elsewhere. "Campus Insights" and "Talent Pool Insights" duplicate other areas. | Sync the tab with `?tab=` via `useSearchParams` and use "Jobs" consistently. | From the second audit |
| 8 | Low | **Inconsistent error handling across the 6 tabs** (CO-AN-05). Some tabs keep their filter bar and show an inline error, while others replace the whole tab (see §2). Users see a different layout depending on which tab failed. | One `AnalyticsTab` wrapper that owns loading, error and locked states. Split the 1,314-line file per tab. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Fine. All 6 tabs fit. |
| Tablet 768×1024 | Tab strip clipped (CO-AN-02, [DS-16](../shared/app-shell.md)). The filter card title wraps to 2 lines. |
| Mobile 390×844 | Tab strip clipped. The filter card is cramped, with the title on 3 lines and the description on 5 (CO-AN-03). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| The period `SelectTrigger` has no label. Its accessible name is only the current value ("Last 30 Days"). | :282-285 | Medium | Add `aria-label="Period"` or a visible `Label`. |
| Hidden overflow on the tablist ([DS-01](../shared/design-direction.md)): keyboard users can reach the clipped tabs with the arrow keys, but sighted users can't see them. | :188 | Medium | See CO-AN-02. |
| The refresh icon button is named ("Refresh summary"). OK. | :292 | — | — |

## Table, modal, sheet or page?

Page with **tabs**, a funnel, bars and a **table** for exact numbers.

## Data and images kept

Nothing is removed. Summary with period and deltas, funnel, overall conversion; gigs (posted, active, closed, average rate); job engagement (views, applications, hires, conversion); tasks (submitted, completions, karma, completion rate, approval funnel, satisfaction); campus (applicants, completers, attendees, quarterly trend); talent pool (filters, level distribution, top groups).

## Field check

49 of the 61 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Karma Distributed; Choose a campus; Dashboard Summary; Dashboard Summary Filters; Active Profile Information; Application Funnel Breakdown; Analytics for "; Approval Funnel; Campus Quarterly Trend; Talent Pool Filters; Min Level Order; Level Distribution.

## Components

- **Reuse as they are:** `StatCard`, `Card`, `Avatar`, `Table`, `QueryErrorState`
- **New shared component:** `RemoteImage` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
