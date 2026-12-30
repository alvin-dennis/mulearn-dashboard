# Company home

| | |
|---|---|
| **Route** | `/dashboard` |
| **Score today** | 6/10 |
| **How it was checked** | browser: company, then compared with the second audit you supplied |
| **Findings** | 2 high, 9 medium, 4 low |

The strongest home page of the four roles: a clear headline and two useful buttons. The space below is mostly empty.

**Keep:** "Find your next hire." with Post a Job and Browse Talent, and the verified badge.

**What makes this page its own:** A recruiter's morning: who applied overnight, what's live, and who to look at next.

## Existing UI

**Page**

![Existing: Company home, page](../assets/existing/company_home.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Company home](../assets/proposed/company_overview.light.webp)

### Dark theme

![Proposed, dark: Company home](../assets/proposed/company_overview.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Not verified | Verification pending | You can post jobs once an admin approves your company. | View application |
| Rejected | Company profile rejected | The reason is shown here. Fix it and send it again. | Update and resubmit |
| No jobs | No active jobs yet | Post a job and applicants will show up here. | Post a Job |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | "No active jobs. Post your first job!" sits alone in a 600px box beside a "Post New" button. | Seen | `StateDisplay` with one button. |
| 2 | Medium | Two pages act as the company start: this one and Company Dashboard. | Seen | Keep both; this one shows numbers, the other is the full list of tools. |
| 3 | Low | Talent pool bars use four unrelated colours. | Seen | One colour with numbers. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **Verification banners are unreadable orange-on-orange** (HOME-06). The "pending verification" banners use `--warning` (#ff8d0c) text on about a 10% tint of itself. The computed ratio is about **2.1:1**, against the 4.5:1 required. | Use a dark amber text token (about #92400e on #fffbeb, 7:1) with an icon. Add a timeline line ("Submitted 28 Dec · usually reviewed within 2 working days") and one action ("Edit application" / "Contact support"). | From the second audit |
| 5 | High | **The unverified Mentor home is a second application form, with no warning at signup** (HOME-07). After a 3-step signup where the user already chose "IG Mentor / Freelancer", the home page is an "Apply to Become a Mentor" form (About you, Expertise, Motivation, Availability, LinkedIn, Preferred IGs). Signup never mentioned this step. The form title is not a heading (the page has `h1 = 0`). Length rules ("min 50 characters") live only in placeholders, which disappear on typing ([DS-15](../shared/forms.md)). The form card sits inside another white card. | Tell users during signup ("Mentor accounts are reviewed; you'll fill a short application next"), or move this form into the signup wizard. On the home page, show a progress card ("Application: not started → submitted → under review → approved") above the form, and put helper text and counters under the fields. See the mentor journey redesign in [Mentor home and application](../mentor/home.md) §7. | From the second audit |
| 6 | Medium | **The quick-action row repeats the sidebar and pushes personal content down** (HOME-01). The four tiles (μJourney, My Circles, Events, Projects) link to items that are already in the sidebar. On mobile they stack into four full-width 120px cards, about 520px of scrolling before any content. | Drop the row, or turn it into a single "Next step" card that changes with the user's state (e.g. "Join your first Learning Circle" when Active Circles = 0, "Finish task X to reach Level 2"). If shortcuts stay, make them a 2×2 grid of compact 56px rows on mobile. | From the second audit |
| 7 | Medium | **The stats contradict each other for new users** (HOME-02). A new account with 0 karma, 0 circles and a 0-day streak shows an "Active learner" pill, "Rank #2", and a Top Performers card saying "No performers data available". | Show "Unranked" until karma > 0. Derive the status pill from activity ("New member" / "Active this week" / "Inactive 14 days"). Hide Top Performers when it's empty, or say "Leaderboard updates every Monday". | From the second audit |
| 8 | Medium | **"My Circles: 0" sits above a list of circles the user isn't in** (HOME-03). The tile says "0 active circles", but the Learning Circles card below lists four circles plus "+8 more circles" with no "Suggested for you" label. It reads as the user's own circles. | Title the card "Suggested circles" when the user has none, and give each row a "Join" or "View" action. Show "My circles" only for real memberships. | From the second audit |
| 9 | Medium | **The Enabler home opens in the Learner view, and the toggle has no state for assistive tech** (HOME-05). A dual-role user lands on the Learner layout every time. The campus view, which is the reason they're an Enabler, sits behind a "Learner \| Enabler" toggle that doesn't remember the choice (`useState("student")`, `home-page.tsx:91`). The toggle buttons have no `aria-pressed` (checked in the browser: `null`). | Default to the campus view for Campus roles and remember the choice in `localStorage` or the URL (`?view=campus`). Render it as shadcn `Tabs`, or a `ToggleGroup` with `aria-pressed`. | The cited code is unchanged |
| 10 | Medium | **The Company home spends its best space on a marketing hero while everything is locked** (HOME-08). Under the pending banner, a full-width blue "Find your next hire." hero promotes features the company can't use yet. Below it are three stat tiles, two very tall "Locked" cards (each with a lock icon, a "LOCKED" chip and the sentence "Available after company verification", saying the same thing three times) and a calendar. On mobile the tile labels truncate ("APPLICATION…", "Available af…") and the LOCKED chip crowds the label. The stat tiles showed loading skeletons for over 3 seconds on desktop before resolving. | While pending, replace the hero and locked cards with a setup checklist: "✓ Account created · ✓ Company details submitted · ◻ Admin verification (pending) · ◻ Add logo · ◻ Invite a co-admin · ◻ Draft your first job (publishes after approval)". Show one locked-state explanation once, not per card. | From the second audit |
| 11 | Medium | **First visit stacks three interruptions** (HOME-10). A brand-new account gets the "Account created" toast, the "What's new 5.8.1" dialog (release notes for a product they've never used) and a 16-step product tour, one after another. Every section then starts its own extra tour on first visit ([DS-20](../shared/tours.md)). "What's new" is dismissed by a cookie, so it comes back on every new browser. | Never show "What's new" to accounts created after the release. Cut the home tour to 4–5 steps, and replace per-page tours with a dismissible "New here?" hint inside each page's empty state. Store dismissal on the user, not a cookie. | From the second audit |
| 12 | Low | **The calendar shows unexplained dots and stray decorative circles, and disappears on mobile** (HOME-04). Dots under dates have no legend and no tooltip. Two large faint circle outlines overlap the date grid (`event-calendar-card.tsx`). The automated check found SVG circles extending past the right edge (`r=1448`). On mobile the calendar is gone, with no replacement list of upcoming events. | Replace it with an "Upcoming" list (next 3 events and meetings: date chip, title, IG, time) that works at every width. If the month grid stays, add a legend and a selected-day panel, and remove the decorative circles ([DS-13](../shared/design-direction.md)). | From the second audit |
| 13 | Low | **Learner gamification shows in the top bar for Mentors and Companies** (HOME-09). The "lvl1 0/20" XP bar (`GameProgressBar`, `app-topbar.tsx`) shows for every role, including Company accounts that can never earn karma. | Render the bar only for roles that earn karma (Student, Pre Member, Enabler in learner view), and give it an accessible label ("Level 1, 0 of 20 karma to Level 2"). | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 14 | Medium | **The tour's buttons have no visible keyboard focus** (HOME-B1). Focus moves between "Skip tour" and "Next" with no visible indicator (driver.js popover styles override focus). | A visible focus ring on the focused tour button. | From the second audit |
| 15 | Low | **Every non-company home requests the company profile** (HOME-B2). The request runs for every role and fails. `useCompanyProfile({ enabled: isCompany })` in the top bar is gated, so another caller isn't. Source-trace it under `src/features/company-jobs/hooks`. | Company data is requested only when the user is acting for a company. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Learner: three-column layout works. The calendar column is the tallest element, which leaves white space under Top Performers. |
| Tablet 768×1024 | The full 240px sidebar stays open ([DS-16](../shared/app-shell.md)), leaving about 500px for content. Cards squeeze into single columns. |
| Mobile 390×844 | The page is longer than 2,600px. The four quick-action tiles stack at full width (HOME-01). The calendar is hidden with no alternative. Company tiles truncate (HOME-08). No horizontal overflow. |

**Recommended:** on mobile, order the page as Next step → Stats → Suggested circles → Upcoming. Quick actions become a 2×2 grid or go away. Collapse the sidebar to icons from 768px to 1279px.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| White on brand blue (#2e85fe) is 3.88:1 for "Continue learning", the active "Home" nav item and calendar "Next"; blue text on white is 3.53:1 ("Explore Learning Circles") | Computed in the browser (probe) | High | [DS-18](../shared/buttons-and-colour.md): darken the primary blue to about #1d6fe0 (4.6:1) or use 16px bold |
| Card titles are not headings; the outline jumps from `h1` to `h3` | Heading dump: `H1 Good afternoon…, H3 December, 2026` | Medium | Make card titles `h2` ([DS-03](../shared/design-direction.md)) |
| Two `<main>` elements and no skip link | Probe: `mains: 2`, `skipLink: false` | Medium | [DS-07](../shared/app-shell.md) |
| 20 text nodes under 12px (XP "0/20" at 9px, chips and weekday labels at 11px) | Probe | Medium | [DS-04](../shared/design-direction.md): minimum 12px, 14px for chips |
| The Learner/Enabler toggle has no `aria-pressed` | Browser attribute check | Medium | HOME-05 |
| Pending banner at 2.1:1 | Computed | High | HOME-06 |
| Calendar dots carry meaning through colour and shape only | Visual | Low | Add a legend and `aria-label` on days with events |

## Table, modal, sheet or page?

Page of cards. Active jobs become a short **table**. No dialog.

## Data and images kept

Nothing is removed. Headline, verified state, Jobs Posted, Applications, Hired, active job listings, event calendar, talent pool with count and top interest groups.

## Field check

17 of the 72 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built (most belong to another role's version of this shared page, which has its own doc):** Coming soon; Mentor account pending verification; My Circles; Projects; Learning Circles; Top Performers; Interest Groups; Rank; Active Circles; Streak; Previous month; Next month; Hours Mentored; Sessions Done; Pending Approvals; Task Requests; Weekly Availability; Applying as; Upcoming Sessions; Accept; Session Requests; My Interest Groups; Mentor Tier; IG Mentor; Company Mentor; About You; Expertise; Why do you want to mentor?; Weekly availability; Not sure yet; LinkedIn Profile URL; Preferred Interest Groups; Monday; Tuesday; Wednesday; Thursday; Friday; Saturday; Sunday; Remove time slot; Overlaps another slot; Top Students; Name; Status; Recent Campus Activity; Member Funnel; Circle Health; Active Members; Campus Karma; Campus Rank; Weekly Karma Trend; Last 7 days; Locked; Top Interest Groups; Company Dashboard.

## Components

- **Reuse as they are:** `StatCard`, `Card`, `Badge`, `Table`, `StateDisplay`, `Button`

[Back to the index](../README.md)
