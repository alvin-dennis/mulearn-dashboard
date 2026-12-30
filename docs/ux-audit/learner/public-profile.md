# Public profile

| | |
|---|---|
| **Route** | `/profile/[muid]` |
| **Score today** | 4/10 |
| **How it was checked** | browser: learner, opening another person's private profile; the full view from code, then compared with the second audit you supplied |
| **Findings** | 2 high, 4 medium, 2 low |

People search links to private profiles, which open a grey "not found" screen with nowhere to go.

**What makes this page its own:** Visitors meet the person first: photo, badge, groups and a year of work, with no edit controls in sight.

## Existing UI

**Private**

![Existing: Public profile, private](../assets/existing/student_profile_adityamenon-mulearn.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Public profile](../assets/proposed/learner_public-profile.light.webp)

### Dark theme

![Proposed, dark: Public profile](../assets/proposed/learner_public-profile.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Private | This profile is private | This member hasn't made their profile public. | Back to people |
| Missing | We can't find this person | Check the muid in the link. | Search people |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | "Could not be found or is private" gives two reasons and no action. | Seen | Say which one it is when the server knows, and add a route back to people search. |
| 2 | High | Search shows private people as clickable cards that end here. | Seen | Mark them private on the card. |
| 3 | Medium | The state has no heading. | Measured | Use `StateDisplay`, which renders one. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **Not-found / private state is a dead end with no heading or next step** (PUBPROF-01). Icon + two paragraphs, no action, no `h1` ([`publicprofile-client.tsx:102-111`](../../../src/app/%28dashboard%29/profile/%5Bmuid%5D/publicprofile-client.tsx#L102)). | `StateDisplay` with `h1` "This profile isn't available", body "It may be private or the link may be wrong.", actions "Search learners" (`/dashboard/search`) and "Go to dashboard" (or "Sign up" for visitors). | The cited code is unchanged |
| 5 | Medium | **Private and non-existent profiles are indistinguishable, even for the owner** (PUBPROF-02). Any failure collapses into "could not be found or is private". When the viewer is the profile owner and their profile is private, they get the same message instead of "Your profile is private". | If `viewer.muid === muid` → "Your profile is private. Turn on **Public Profile** in Profile settings" + button to `/dashboard/profile`. Otherwise use the backend status (404 vs 403) to choose the copy. | From the second audit |
| 6 | Low | **No active navigation state and no way back** (PUBPROF-03). Sidebar highlights nothing on `/profile/...`; the page has no back link. | Add a "← Back" link (history-aware with fallback to `/dashboard/search`) above the banner. | From the second audit |
| 7 | Low | **Populated view reuses own-profile widgets that may not fit a visitor** (PUBPROF-04). The populated view renders the same stat row, tabs and `ProfileSidebar` as the owner's page ([`publicprofile-client.tsx:124-188`](../../../src/app/%28dashboard%29/profile/%5Bmuid%5D/publicprofile-client.tsx#L124)); whatever the own-profile issues are (contradictory stats, mobile ordering — see [My profile](../learner/profile.md) PROF-02/04) likely repeat here. | For visitors lead with About, skills/IGs, projects and achievements; move karma/grit into a secondary tab. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 8 | Medium | **Server or network errors are shown as "not found or private"** (PUBPROF-B1). "Profile not found … or is private" (same branch for every error, line 102). See [DS-19](../shared/states.md). | "Something went wrong" with Retry. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Empty state fine, sits in the top third of an otherwise blank 800px card. |
| Tablet 768×1024 | Same; [DS-16](../shared/app-shell.md) sidebar. |
| Mobile 390×844 | Same; text wraps well. | desktop · tablet · mobile.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| No `h1` (or any heading) in the not-found state | Automated `h1: 0` all viewports | Medium | Render the title as `h1` |
| Tab strip and switches inherit own-profile problems | Shared components (see PROF-A1/A3) | Medium | Fix in shared components |
| Full-screen `Loader` without live-region text | [`publicprofile-client.tsx:90-97`](../../../src/app/%28dashboard%29/profile/%5Bmuid%5D/publicprofile-client.tsx#L90) | Low | Skeleton with `aria-busy` |

## Table, modal, sheet or page?

Page with the same layout as My profile, read-only. No dialogs apart from achievement details.

## Data and images kept

Nothing is removed. The same public sections as My profile; the private or missing message.

## Field check

31 of the 109 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built (most belong to another role's version of this shared page, which has its own doc):** Profile not found; Delete; Delete Project; Discard; Title; Description; Visibility; Draft — only you can see; Published — visible on profile; Archived — hidden, kept for reference; Media & Links; Logo; Team Members; Add Members; Team members can be added after saving; Review & Submit; Description Preview; Step; Your project; Add; Screenshots; About; Built With; Makers; Upvote; Sign in to leave a comment; Creator; Project options; On Fire; Charged Up; Needs a Spark; Quick Actions; Account Settings; Edit; Edit social links; Cancel; Save; Connect with me; Open to Gigs; Profile Settings; Mentor View; Edit Profile; Level progress; Mine Left; Awarded for; Intern Task; Scroll to see more; Edit interest groups; Less; More; Retry loading badges; Earned; Eligible; In Progress; Ready to claim!; View credential; Enlarge credential image; Select DID to issue credential to; Enlarged credential image; How to link your DID; and 18 more.

## Components

- **Reuse as they are:** `Tabs`, `StatCard`, `StateDisplay`, `Button`

[Back to the index](../README.md)
