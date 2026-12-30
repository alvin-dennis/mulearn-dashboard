# Company dashboard

| | |
|---|---|
| **Route** | `/dashboard/company` |
| **Score today** | 5/10 |
| **How it was checked** | browser: company; also opened as a learner, then compared with the second audit you supplied |
| **Findings** | 2 high, 7 medium, 1 low |

Ten large cards that repeat the menu. A company owner learns nothing about their jobs or applicants here.

**Keep:** The "You're not part of a company" page shown to others. It explains who the area is for.

**What makes this page its own:** Ten tools become three jobs, hire, build a community, run the team, each with its own illustration.

## Existing UI

**Page**

![Existing: Company dashboard, page](../assets/existing/company_company.webp)

**No access**

![Existing: Company dashboard, no access](../assets/existing/student_company.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Company dashboard](../assets/proposed/company_home.light.webp)

### Dark theme

![Proposed, dark: Company dashboard](../assets/proposed/company_home.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Ten equal cards copy the sidebar, so the page adds a click. | Seen | Compact list in three groups with the same links. |
| 2 | Medium | Collaborations says "other industry organizations", while the page itself is about campuses and interest groups. | Seen | "Partner with campuses and interest groups". |
| 3 | Medium | The title is larger than on every other company page. | Seen | `PageHeader`. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **Cards look fully available while the company is unverified and the sidebar shows every destination as locked** (CO-02). The cards are static (:30-115) and never read `useCompanyProfile().status`. At the same time the sidebar replaces the icon of all 11 company rows, and Talent Pool, with a lock (app-sidebar.tsx:131-138). The overview has no pending banner. That banner exists only on `/dashboard`. | Read the company status once, in the layout's `CompanyAccessGate` or a `useCompanyStatus` hook. Render one `VerificationBanner` (status, submitted date, what is reviewed, "Edit registration" link) at the top of **every** company page. Mark each card with "Available after verification" and dim it, as the sidebar already does. | From the second audit |
| 5 | Medium | **The overview is orphaned and duplicates both the sidebar and the company home** (CO-01). No nav entry links to `/dashboard/company` (nav-config.ts has `company-*` items for every sub-page but none for the hub). Meanwhile `/dashboard` renders a company-specific home ("Company Dashboard / Find your next hire.", verification banner, locked "Active Job Listings" and "Talent Pool" widgets). That makes two pages called "Company Dashboard". | Merge the two. Make `/dashboard` (company home) the single company overview, with a verification status, counts and next actions. Redirect `/dashboard/company` to it, or keep the route as a "Workspace" landing page and add it as the first row of the Company group. See §7. | From the second audit |
| 6 | Medium | **Overview cards and sidebar items disagree on names and membership** (CO-03). The card titles differ from the sidebar labels: "Manage Jobs & Gigs" vs "Job Management", "Co-Admin Management" vs "Co-Administrators", "Interest Group Sponsorships" vs "IG Sponsorships". The tab titles are different again ("Company Jobs", "Company Administrators"). The overview has a "Manage Events" card (:108-115) that points to `/dashboard/manage-events`, which the sidebar files under the *Management* group (`group: "platform"`, nav-config.ts:592-599), not under Company. The sidebar has "IG Requests" and "Problem Statements", which have no card. "Problem Statements" also appears twice in the sidebar (main list and Company › Operations, [DS-10](../shared/app-shell.md)). | Generate both the cards and the sidebar from the same `NAV_ITEMS` entries (title, icon, description). Move "Manage Events" into the Company group for company actors. Use one name per destination. | From the second audit |
| 7 | Medium | **The sidebar's "Operations / Insights & partners" split misfiles items, and the workspace is buried below learner navigation** (CO-04). `NAV_SUBGROUP_LABELS` (nav-config.ts:84-87) puts **Co-Administrators** (team and settings), **Event Templates** (an operational tool) and **IG Sponsorships** (a spending decision) under "Insights & partners", next to Analytics. "IG Requests" sits under Operations while its sibling "IG Sponsorships" sits under Insights. The Company group comes after 10 learner rows, Talent Pool and a "Management" group, inside a scroll region that is 607 px tall with 1135 px of content and a hidden scrollbar ([DS-01](../shared/design-direction.md)). At 1440×900 the Company group is cut off at its "OPERATIONS" label. | For company actors, put the company workspace first and collapse the learner items into an "Explore μLearn" group. Re-bucket the rows into **Hiring** (Jobs, Talent Pool), **Community** (Tasks, Mentors, Events, Event templates, Problem statements), **Partnerships** (Collaborations, IG sponsorship, IG requests), **Insights** (Analytics, Impact & feedback) and **Company settings** (Profile, Co-admins). See §7. | From the second audit |
| 8 | Medium | **Template-style card grid with no data: long on mobile, low information** (CO-05). There are 10 identical cards with grey icon tiles and marketing copy, some of which overpromises ("gig funnel stages, candidate conversion indexes, and ecosystem talent distribution"). At 390 px the cards stack into one column more than 2,600 px tall (the screenshot is clipped at 2,600 px before "Manage Events"). | Replace the grid with the status-first overview in §7: a verification card, 3–4 KPI tiles, "Needs your attention" and compact quick links (a 2-column icon list on mobile). | From the second audit |
| 9 | Medium | **Learner gamification and learner navigation shown to a company POC** (CO-06). The top bar shows the learner level/karma pill ("lvl1 · 0/20"). The main nav lists Leaderboard, µVerse, Weekly Twitches and Projects for a company account. | Hide the karma pill and learner-only rows when the user's primary role is Company, and keep them under "Explore μLearn" if they're still wanted. | From the second audit |
| 10 | Low | **Tab title duplication** (CO-07). `title: "Company Dashboard \| μLearn"` (:23-24) produces "Company Dashboard \| μLearn \| μLearn" ([DS-22](../shared/app-shell.md)). | `title: "Company workspace"`. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 3-column grid, with the last card alone. The sidebar company group is cut off below the fold (CO-04). |
| Tablet 768×1024 | Full 240 px sidebar ([DS-16](../shared/app-shell.md)) leaves a 2-column grid of narrow cards whose descriptions wrap to 5 lines. Only 3 company nav rows are visible. |
| Mobile 390×844 | A single column more than 2,600 px tall (CO-05). Cards are full-width links, so the tap targets are fine. |

Recommendation: replace the grid with the overview in §7. On mobile, show quick links as a 2-column icon list.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Card links have no focus-visible style. `hover:bg-muted/50` is the only state (:139). | page.tsx:134-139 | Medium | Add `focus-visible:ring-2 ring-ring ring-offset-2 rounded-xl` to the `Link`. |
| The whole card is the link name: the title, the description *and* "View Jobs →" are read as one long accessible name. | page.tsx:133-155 | Low | Use the title as the link (`<CardTitle><Link …>` plus the stretched-link pattern) and mark the arrow text `aria-hidden`. |
| Locked sidebar rows are still links. The lock is shown only as an icon swap and `opacity-70`, with the tooltip only in collapsed mode, so screen-reader users get no "locked" state. | app-sidebar.tsx:138-176, :186-194 | Medium | Add `aria-describedby` or visually hidden "(available after verification)" text. Decide whether the rows are links or disabled (mentor rows use `aria-disabled` spans, :178-185). |
| The description text is 12 px muted grey. | :145 | Low | Use `text-sm`. |

## Table, modal, sheet or page?

**List** of destinations. No table or dialog.

## Data and images kept

Nothing is removed. All eleven destinations with their descriptions: jobs, tasks, mentors, analytics, co-admins, impact, collaborations, IG sponsorships, event templates, IG requests, manage events.

## Field check

11 of the 11 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `PageHeader`, `Card`, `Separator`, `Button`, `Alert`

[Back to the index](../README.md)
