# Campus page

| | |
|---|---|
| **Route** | `/dashboard/campus/[id]` |
| **Score today** | 5/10 |
| **How it was checked** | browser: learner, then compared with the second audit you supplied |
| **Findings** | 2 high, 6 medium, 4 low |

Good sections, but on a quiet campus it is a wall of zeros, with a chart of black dashes and a ranking of people tied at 0.

**What makes this page its own:** A college gets its own front door: rank and members first, then the people who run it, by name and face.

## Existing UI

**Page**

![Existing: Campus page, page](../assets/existing/student_campus_ad3a3793-d780-4ec1-b03e-fac92e0faa0d.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Campus page](../assets/proposed/campus_public.light.webp)

### Dark theme

![Proposed, dark: Campus page](../assets/proposed/campus_public.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Missing | Campus not found | It may have been merged or renamed. | Search campuses |
| Quiet week | No karma earned this week | The trend fills in as members finish tasks. | none |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | A chart with no data draws seven black dashes that look broken. | Seen | "No karma this week" in place of the chart. |
| 2 | High | This page and the manage page name different campus leads and count different active members (4 here, 31 there). | Seen on the same day | Agree on one source, and label the period of each number. |
| 3 | Medium | Ten learners with 0 karma are ranked 1–10. | Seen | Hide ranks until someone has karma. |
| 4 | Low | "1 members". | Seen | "1 member". |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | Medium | **Weekly Karma Trend draws seven flat bars and hides the values** (CAMP-D-01). When every day is 0 the chart still renders (empty state only triggers for `data.length === 0`, weekly-karma-card.tsx:24, 69) with each bar forced to `Math.max(height, 2)%` (:44). Value labels are `opacity-0` until hover when 0 (:38), and the tooltip is hover-only (:46). | If `sum === 0`, show "No karma earned in the last 7 days" in the existing empty-state box. Otherwise always print values above bars, and give the chart an `aria-label` summary ("Weekly karma: Tue 0, Wed 12, …"). | From the second audit |
| 6 | Medium | **Mobile chart is clipped with a hidden horizontal scroll** (CAMP-D-02). The chart has `min-w-[480px]` inside `overflow-x-auto scrollbar-none` (weekly-karma-card.tsx:25-26) — wider than a 390px screen, with no scrollbar ([DS-01](../shared/design-direction.md)). | Drop the min-width; 7 bars fit in 340px with `gap-1` and single-letter day labels ("T 22"). | From the second audit |
| 7 | Medium | **"Rank #1 among all campuses" with 0 karma; ties shown as ranks** (CAMP-D-03). The stat row shows TOTAL KARMA **0** next to RANK **#1 among all campuses** (stats-cards.tsx:11-18). The Top-10 list ranks ten people 1–10 who all have 0 karma. | Show "Unranked" / "—" when karma is 0, and use shared ranks for ties ("=1"). Make both pages read the same rank source (backend). | From the second audit |
| 8 | Medium | **Tablet: two-column cards are too narrow (truncation and broken rows)** (CAMP-D-05). At 768px the `md:grid-cols-2` sections (campus-view.tsx:210, 221) get ~235px each because the sidebar stays open ([DS-16](../shared/app-shell.md)). "Creative Design" truncates to "Creativ…", Top-10 names/MUIDs truncate, and Karma-by-Cluster rows wrap the value under the label ("Unclustered / 0 karma · 16 / members"). | Switch these grids to `lg:grid-cols-2`; in Karma by Cluster put the value on its own line by design (`flex-col sm:flex-row`). | From the second audit |
| 9 | Medium | **Failure looks like "Campus Not Found"** (CAMP-D-06). Any `!info` — including a network/500 error — renders "Campus Not Found … with ID: {id}" (campus-view.tsx:115-127). `isError` is never read ([DS-19](../shared/states.md)). | Distinguish 404 (not found + link to Search) from other errors (`StateDisplay variant="error"` + Retry). Don't print the ID. | From the second audit |
| 10 | Low | **Raw role codes, "Global Ig"-style copy and grammar** (CAMP-D-04). Execom roles render the backend value verbatim: "CRD CampusIGCoLead", "CRD CampusIGLead" (`member.role_title`, campus-detail-sections.tsx:96). Counts read "1 members" (:176, :205). Execom initials ("AM", "FR") have no avatar circle, unlike the Top-10 list. | Map role codes to labels ("Creative Design · IG Co-lead"); pluralise counts; reuse the `Avatar` fallback. | From the second audit |
| 11 | Low | **No way back and inconsistent profile links** (CAMP-D-07). No breadcrumb/back link; only Execom names are links (campus-detail-sections.tsx:86-94). Tab title is the static "Campus Details \| μLearn" (page.tsx:5), not the campus name. | Breadcrumb "Search › Campuses › {name}"; link Campus Lead and Top-10 rows to `/profile/{muid}`; `generateMetadata` with the campus name. | From the second audit |
| 12 | Low | **Mobile: four tall stat cards cost ~740px** (CAMP-D-08). Stats stack one per row (`md:grid-cols-2 lg:grid-cols-4`), each ~170px tall. | `grid-cols-2` on mobile with compact stat tiles. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Clean layout; empty chart dominates (CAMP-D-01). |
| Tablet 768×1024 | Stats 2×2 (good); 2-column people cards too narrow (CAMP-D-05). |
| Mobile 390×844 | Everything stacks; chart clipped (CAMP-D-02); 3,000px page. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Chart has no text alternative; values hover-only | weekly-karma-card.tsx:38, 46 | Medium | Visible values + `role="img"` with summary label, or a visually-hidden table. |
| Section titles are `div`s (CardTitle), only one heading on the page | headings: `H1` only | Low | Render CardTitle `as="h2"` ([DS-03](../shared/design-direction.md)). |
| 10px text (chart dates, "LAST 7 DAYS") | weekly-karma-card.tsx:19, 59 | Low | `text-xs` minimum ([DS-04](../shared/design-direction.md)). |
| Decorative blobs and icons not hidden | campus-view.tsx:134-135 | Low | `aria-hidden`. |

## Table, modal, sheet or page?

Page of cards. Top 10 is a **table**. No dialogs.

## Data and images kept

Nothing is removed. Name, zone, code, social links, total karma, rank, members, active members, weekly karma trend, campus lead, enabler, execom, active IG chapters with leads, top 10 leaderboard, karma by cluster with member counts.

## Field check

22 of the 23 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Campus Details.

## Components

- **Reuse as they are:** `StatCard`, `Card`, `Table`, `Avatar`, `StateDisplay`

[Back to the index](../README.md)
