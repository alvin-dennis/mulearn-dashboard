# Mentor home and application

| | |
|---|---|
| **Route** | `/dashboard`, `/dashboard/mentor` |
| **Score today** | 6/10 |
| **How it was checked** | browser: mentor, not yet approved, then compared with the second audit you supplied |
| **Findings** | 4 high, 8 medium, 1 low |

A useful application form that shows even after applying, without a clear status.

**What makes this page its own:** An approved mentor lands on today: who is waiting, what's next, and how many hours they've given.

## Existing UI

**Page**

![Existing: Mentor home and application, page](../assets/existing/mentor_home.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Mentor home and application](../assets/proposed/mentor_home.light.webp)

### Dark theme

![Proposed, dark: Mentor home and application](../assets/proposed/mentor_home.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Under review | Application submitted | Your mentor profile is awaiting admin approval. You can keep learning meanwhile. | Edit application |
| Not approved | Your application was not approved | The reviewer's reason is shown here. Fix it and send it again. | Update and resubmit |
| Deactivated | Your mentor account is deactivated | You can keep using µLearn as a learner. Contact an administrator. | none |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | No h1, and the status is below the fold when a form is showing. | Measured; [`mentor-home.tsx:263`](../../../src/features/home/components/mentor-home.tsx#L263) | Status alert at the top with a page heading. |
| 2 | Medium | "Do you want to modify your application?" is a switch that reveals fields. | [`mentor-home.tsx:297`](../../../src/features/home/components/mentor-home.tsx#L297). Also in the second audit (MENT-07) | An Edit application button. |
| 3 | Medium | Minimum lengths sit in placeholders ("min 50 characters") and disappear on typing. | Seen | Counter under the field. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **The mentor journey asks twice and only reveals the review step at the end** (MENT-01). At registration the user picks the Mentor role card, answers "Are you a FREELANCER?" and picks "IG Mentor" ([`register-role-details.tsx:1014-1045`](../../../src/features/auth/components/register-role-details.tsx#L1014)). Nothing there says the role needs admin approval (the only "review" copy in that file is for companies, `:291`). After signup, Home shows a second form, "Apply to Become a Mentor" (about you ≥50 chars, ≥3 skills, motivation ≥30 chars, availability, LinkedIn, IGs) ([`mentor-home.tsx:162-168`](../../../src/features/home/components/mentor-home.tsx#L162)). The form has no heading context ("Step 2 of 3"), and no line says that an admin reviews the application or how long that takes. The user only learns that after submitting, on the "Application submitted" card (`:257-311`). | Add a three-step onboarding stepper ("1 Account created ✓ · 2 Mentor application · 3 Admin review") above the form, with a line like "An admin reviews applications, usually within N days. Until then you can use μLearn as a learner." Mention the same at signup on the Mentor role card. See the §7 redesign. | The cited code is unchanged |
| 5 | High | **The mentor workspace is hidden below the fold of the sidebar** (MENT-02). The sidebar lists twelve learner items, then "Management", then "Mentoring". Measured at 1440×900: "Mentoring" label top = 668px; Sessions 700, Task Requests 744, Mentees 788. The fixed bottom block begins at about 676px, so all three rows sit behind it until you scroll the sidebar, and the sidebar has no visible scrollbar ([DS-01](../shared/design-direction.md)). At 768×1024 the active "Mentees" pill is cut in half by the footer divider. | For users with the Mentor role, put the "Mentoring" group first (above the learner items) or show it as a role-switchable workspace (see §7). Always show a scroll affordance in the sidebar (fix [DS-01](../shared/design-direction.md) for `[data-sidebar=content]`). | From the second audit |
| 6 | High | **Locked vs unlocked mentor pages is inconsistent and unexplained** (MENT-04). Only Sessions and Task Requests are locked (`isMentorFeatureItem`, [`nav-config.ts:241-244`](../../../src/lib/nav-config.ts#L241)). Mentees is a normal link, and Opportunities isn't in the sidebar at all. The locked rows are `<span aria-disabled>` with no `tabindex`, so keyboard users can't reach them. The explanatory tooltip ("Available after mentor approval", [`app-sidebar.tsx:163-168`](../../../src/components/dashboard/app-sidebar.tsx#L163)) is a `SidebarMenuButton` tooltip, which only appears when the sidebar is collapsed: hovering the locked row in the expanded sidebar showed **no tooltip** (`[role=tooltip]` count 0). The URLs stay reachable: Home cards and the mentor profile link straight to `/dashboard/mentor/sessions` and `/task-requests`, where the full page renders (see MENT-SESS-01, MENT-TR-02). | Use one rule: every mentor page is either reachable with an in-page locked state or hidden. Recommended: keep the rows as links, show a small "In review" badge instead of a lock, and let each page render the shared locked panel from §7. If rows stay non-links, make them focusable buttons that open a popover with the reason and a link to the application. | Rechecked in today's code: still there |
| 7 | Medium | **Learner gamification is shown to mentors** (MENT-03). The topbar shows the learner XP bar ("lvl1 · 0/20") for every role (`GameProgressBar`, [`app-topbar.tsx:106-108`](../../../src/components/dashboard/app-topbar.tsx#L106), hidden only below `md`). The sidebar gives a mentor μJourney, Learning Circle, Leaderboard and μVerse ahead of their own tools. | While the mentor persona is active, replace the XP bar with a status chip ("Application in review" / "Mentor · 2 sessions this week"). Keep learner items in a collapsible "Learning" group below "Mentoring". | The cited code is unchanged |
| 8 | Medium | **PersonaSwitcher ("Act as") is hard to understand and changes little that is visible** (MENT-05). For mentors with grants, the topbar shows an outline pill (⇄ icon + "Learner" / "Mentor" / a scope name such as an IG), which opens an "Act as" radio menu: Learner, then one row per grant ([`persona-switcher.tsx:93-120`](../../../src/features/mentor/components/persona-switcher.tsx#L93)). Choosing a row POSTs `/mentor/persona/switch/` and toasts "You're now browsing as a learner" or "You're now mentoring as X" (`:72-90`). In the frontend, the active persona is read only by the Profile page ([`profile-client.tsx:92-98`](../../../src/app/%28dashboard%29/dashboard/profile/profile-client.tsx#L92)) and as the default scope in the New Session dialog ([`session-create-dialog.tsx:69`](../../../src/features/mentor/sessions/components/session-create-dialog.tsx#L69)). The sidebar, Home and XP bar don't change. Below `sm` the label is hidden and the button is a bare ⇄ icon (`:104`). The switcher is hidden entirely for unverified mentors (`if (!hasScopes) return null`, `:44`), so the test account never saw it. | Rename it to what it does: a "Mentoring for: [IG name ▾]" scope picker inside the Mentoring workspace (and in the New Session dialog). If a true learner/mentor mode is wanted, make it a workspace switch that changes the sidebar and Home (see §7). Keep the text label visible on mobile, or move it into the account menu. | The cited code is unchanged |
| 9 | Medium | **Four different explanations of the same blocker** (MENT-06). The single fact "your mentor application isn't approved" is worded four ways, and three of them are wrong or jargon: - Sidebar tooltip (collapsed only): "Available after mentor approval". - New Session dialog: "You need an active mentor grant for an interest group, campus or company to create a session." ("grant" is internal jargon.) - Submit Task dialog: "You must be assigned to an Interest Group before submitting tasks. Contact your admin to get assigned." (This sends the user to an admin when the real next step is the application.) - New Opportunity dialog: the IG select placeholder "No linked IGs — link one from your profile". (The profile can't do this before approval.) | Add one `MentorAccessNotice` component driven by the onboarding state (`not_applied \| pending \| rejected \| approved-without-scope`) with one approved message per state and a single CTA ("Finish your application", "View application", "Choose an IG to mentor"). Use it in every dialog and page. | From the second audit |
| 10 | Medium | **Application page has no heading and two unlabeled inputs** (MENT-08). The form title is a `CardTitle` (div) ([`mentor-onboarding-form.tsx:187-193`](../../../src/features/mentor/onboarding/components/mentor-onboarding-form.tsx#L187)), so the page has 0 headings ([DS-03](../shared/design-direction.md)). The skill tag input ("Type a skill and press Enter…") and the availability `select` have no programmatic label (Results JSON `unlabeled`). | Render the title as `<h1>` (via `PageHeader`) and connect the visible "Expertise" and "Weekly availability" labels with `htmlFor` / `aria-labelledby`. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 11 | Medium | **"Update your preferred IGs" links to a route that redirects back to Home** (MENT-B1). `href="/dashboard/mentor"` ([`my-igs-card.tsx:46-50`](../../../src/features/home/components/mentor/my-igs-card.tsx#L46)) redirects to `/dashboard`, the page you were already on. | A place to edit preferred IGs (mentor profile edit). | The cited code is unchanged |
| 12 | Medium | **A failed status request shows the "Apply" form and locks the workspace** (MENT-B2). `deriveOnboardingState` returns `not_applied` whenever there is no data, not only on a 400 ([`use-onboarding.ts:82-90`](../../../src/features/mentor/onboarding/hooks/use-onboarding.ts#L82)), so Home shows a blank application form. The sidebar treats any non-`APPROVED` result, errors included, as pending ([`use-filtered-nav.ts:76-77`](../../../src/hooks/use-filtered-nav.ts#L76)) and locks Sessions and Task Requests. | An error with Retry. Workspace state unchanged. | The cited code is unchanged |
| 13 | Low | **Home fires mentor overview, session and availability requests before an application exists** (MENT-B3). `useMentorOverview`, `useMentorSessions("SCHEDULED"/"PENDING")` and `useAvailabilitySlots` run unconditionally ([`mentor-home.tsx:112-125`](../../../src/features/home/components/mentor-home.tsx#L112)) and return 400/403 on every load. | Only the status request until the mentor is approved. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Form centred at about 670px wide in a 1180px panel; the Mentoring sidebar group is hidden behind the footer (MENT-02). |
| Tablet 768×1024 | Full 240px sidebar kept ([DS-16](../shared/app-shell.md)); the form fits. The Mentoring group shows only partly. |
| Mobile 390×844 | Form card nested in the page card (double border, narrow fields); placeholder text wraps to two lines in textareas; the XP bar is hidden (good). |

Recommended: drop the inner card border below `sm`; show the stepper as a compact "Step 2 of 3" line on mobile.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Register "Are you a FREELANCER?" switch has no associated label | register-role-details.tsx:1019-1023 | Medium | `<Label htmlFor>` / `aria-labelledby` |

## Modals and sheets

**Drawn above:** Apply to Become a Mentor; Set Availability.

## Table, modal, sheet or page?

Page of cards once approved; before that, the application form on the same page. No dialog.

## Data and images kept

Nothing is removed. Approved: verified mentor, expertise, availability, active learners, volunteer hours, sessions done, pending approvals, upcoming sessions, session requests, my interest groups, calendar. Applying: mentor tier, about you, expertise, reason, weekly availability, LinkedIn, preferred interest groups, status messages.

## Field check

35 of the 73 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built (most belong to another role's version of this shared page, which has its own doc):** Coming soon; Company profile rejected; Verification pending; Mentor account pending verification; My Circles; Events; Learning Circles; Top Performers; Total Karma; Rank; Active Circles; Streak; Karma; Previous month; Next month; Company Mentor; Company; Not sure yet; Overlaps another slot; Top Students; Name; Level; Status; Recent Campus Activity; Member Funnel; Circle Health; Active Members; Campus Karma; Campus Rank; Weekly Karma Trend; Locked; Top Interest Groups; Jobs Posted; Hired; Find your next hire; Company Dashboard; Verified Company; Mentor Dashboard.

## Components

- **Reuse as they are:** `PageHeader`, `Alert`, `Form`, `TagInput`, `MultiSelect`, `Button`

[Back to the index](../README.md)
