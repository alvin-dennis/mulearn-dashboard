# Campus dashboard

| | |
|---|---|
| **Route** | `/dashboard/campus/manage` |
| **Score today** | 4/10 |
| **How it was checked** | browser: enabler, transfer dialog, then compared with the second audit you supplied |
| **Findings** | 5 high, 9 medium, 1 low |

Everything an enabler needs, stacked in one numbered page over 4,700px long on a phone.

**What makes this page its own:** A campus lead's cockpit in five tabs. Growth on top, and the two things waiting for a decision right under it.

## Existing UI

**Page**

![Existing: Campus dashboard, page](../assets/existing/enabler_campus_manage.webp)

**Transfer**

![Existing: Campus dashboard, transfer](../assets/existing/enabler_campus_manage.modal1.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Campus dashboard](../assets/proposed/campus_manage.light.webp)

### Dark theme

![Proposed, dark: Campus dashboard](../assets/proposed/campus_manage.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Quiet period | No activity recorded this period | Pick a longer range. | Last 30 days |
| No chapters | No IG chapters yet | Start one and assign a lead. | New Chapter |
| No match | No students match | Try another group, cluster or status. | Clear filters |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | One 2,675-line screen with numbered headings ("1. Dashboard Overview"). | [`campus-manage-dashboard.tsx`](../../../src/features/campus-manage/components/campus-manage-dashboard.tsx) | Four tabs with the same content. |
| 2 | High | The enabler can open Transfer Campus Lead, which says it "removes your current campus lead role", though they are not the lead. | [`transfer-lead-dialog.tsx:87`](../../../src/features/campus-manage/components/transfer-lead-dialog.tsx#L87) | "[Name] will stop being campus lead." |
| 3 | High | Selects have no names, and 29 texts are 8–10px. | Measured | Labels; 12px minimum. |
| 4 | Medium | The page has no h1. | Measured | `PageHeader`. |
| 5 | Medium | Failed member loads look like an empty campus. | [`campus-manage-dashboard.tsx`](../../../src/features/campus-manage/components/campus-manage-dashboard.tsx) | `QueryErrorState`. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 6 | High | **No-campus state shows a fake dashboard of dashes and zeros** (CAMP-M-01). When `campus-details`, `student-details`, `events`, `execom`, … all fail (400), the overview falls back to `"-"`, `0` and the letter "C" (lines 958-980), Lead "-", Enabler "Not assigned", and the Transfer buttons stay enabled. Errors are not distinguished from "no data" ([DS-19](../shared/states.md)). | Detect "no campus linked" (or any overview error) and render one state: "You're not linked to a campus yet — ask your Lead Enabler / contact support" (+ link to Settings → Campus). Show a real error state with Retry for 5xx. | From the second audit |
| 7 | High | **Filters unlabeled (native selects + search)** (CAMP-M-06). Three native `<select>`s and the student search have no label (results `unlabeled`: `input ph="Search students..."`, 3× `select`); browser probe found `aria-label` "none" on all three selects. | `aria-label` ("Interest group", "Cluster", "Alumni status", "Search students") or visible labels. | From the second audit |
| 8 | Medium | **No h1; numbered document-style sections** (CAMP-M-02). `CardTitle` "Campus Dashboard" (line 916) is a div; section titles are h2 with "1." / "2." prefixes (lines 922, 1155); the rest of the page is unlabelled. | `PageHeader` with the campus name as h1 ("CET Trivandrum · Campus dashboard"), unnumbered h2s ("Overview", "Students", "Activity"). | From the second audit |
| 9 | Medium | **Transfer Campus Lead dialog: wrong copy for Enablers, destructive button always enabled** (CAMP-M-03). The dialog says "This action removes your current campus lead role." to an Enabler who isn't the lead; the red "Transfer" button is enabled before any member is selected; Transfer is offered when Lead is "-". | Role-specific copy ("Assign a new campus lead. The current lead, X, will lose the role."), disable the confirm until a member is chosen, hide Transfer when there's no campus. | From the second audit |
| 10 | Medium | **One very long page for six jobs** (CAMP-M-04). Overview, students table, five-tab workspace and social card stacked in one 2675-line component; 2313px desktop / 3696px mobile with no data. | Top-level tabs with URL state: Overview · Students · Events · Execom · IG chapters · Link verification · Settings (social links). See §7. | From the second audit |
| 11 | Medium | **Micro uppercase labels everywhere** (CAMP-M-05). KPI labels, filter pills ("INTEREST GROUP", "ALL CLUSTERS", "STATUS: ALL" at `text-[11px]` uppercase), card titles ("KARMA BY CLUSTER" `text-[11px] font-black text-muted-foreground/70`), Social Presence copy at `text-[10px] text-muted-foreground/40` (line 2539). | 12–14px sentence-case labels using tokens; remove opacity-based greys. | From the second audit |
| 12 | Medium | **Tab row clipped on tablet and mobile** (CAMP-M-07). Five tabs in a horizontally scrolling `TabsList` with hidden scrollbar ([DS-01](../shared/design-direction.md)). | Wrap tabs or use a `Select` on small screens; show fade edges. | From the second audit |
| 13 | Medium | **Students-by-level chart contradicts "Total members 0"** (CAMP-M-09). KPIs say 0 total/active members while "Students by level" draws a bar to 25 at level 1. | Confirm which endpoint feeds the chart (`useStudentLevels`) and whether it is scoped to the user's campus; hide charts when the campus can't be resolved (CAMP-M-01). | Needs checking |
| 14 | Low | **Decorative hero (gradient, grid pattern, monogram)** (CAMP-M-08). Teal→sky→violet gradient + 25px grid pattern + backdrop blur + gradient monogram tile (lines 942-958). | Plain card with campus name, code, zone, lead/enabler and two KPI numbers. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 15 | Medium | **Request failures render as zeros and "No data"** (CAMP-M-B1). All sections show 0 / "-" / "No students found." / "No activity recorded this period" while every campus endpoint returns 400 ([DS-19](../shared/states.md)). | An error or "no campus" message. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 5 KPI cards in a row; filters right-aligned; 2313px tall. |
| Tablet 768×1024 | KPI cards 3+2 with labels wrapping ("TOTAL / MEMBERS"); tabs clipped (CAMP-M-07); 3471px. |
| Mobile 390×844 | KPI 2-column, last card alone; filters wrap to 2 rows; tabs clipped; 3696px. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| No h1 | Automated | Medium | `PageHeader` |
| 3 native selects + search unlabeled | Automated + probe | High | Labels |
| 9–11px text, 40–70% opacity greys | Source/screenshot | Medium | [DS-04](../shared/design-direction.md) |
| Hidden horizontal scroll on tabs | Screenshots | Medium | [DS-01](../shared/design-direction.md) |
| Campus name heading renders "-" | Automated `H3:-` | Low | Don't render empty headings |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Transfer Campus Lead / Enabler | Search, then a red Transfer | Keep the dialog; name both people before confirming |
| Transfer IG role | Same pattern | Same change |
| Add / Edit IG chapter | Two dialogs | Keep; share one form |

**Drawn above:** Transfer Campus Lead; Create IG Chapter; Devika Kurup.

## Table, modal, sheet or page?

Page with **tabs**. Members, Events and Link Verification are paged **tables**; row details in a **sheet**; transfers, roles and chapters in **dialogs**.

## Data and images kept

Nothing is removed. Campus card with lead and enabler, total, 7- and 30-day karma, global rank, members, active members, active IG chapters, karma trend; member table (student, karma, level, department and cluster, alumni status, passout year, action), CSV export, nominate as campus mentor; karma by cluster, events by tag, students by level, events table (scope, organiser, category, interested), execom roster and roles, IG chapters with lead and co-lead, link verification requests, social links.

## Field check

0 of the 1 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Manage Campus.

## Components

- **Reuse as they are:** `Tabs`, `StatCard`, `Table`, `Sheet`, `ConfirmDialog`, `MuidSearchInput`, `Switch`, `Badge`

[Back to the index](../README.md)
