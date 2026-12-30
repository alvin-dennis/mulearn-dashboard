# Interest group

| | |
|---|---|
| **Route** | `/dashboard/interest-groups/[id]` |
| **Score today** | 3/10 |
| **How it was checked** | browser: learner, two groups: Civil crashed, Comics opened, then compared with the second audit you supplied |
| **Findings** | 1 critical, 2 high, 6 medium, 4 low |

Some groups cannot be opened at all: one image address from µLearn's own media server takes the page down. Groups that do open show a long page with repeated text.

**What makes this page its own:** The group's own character welcomes you, and a long page becomes five short tabs.

## Existing UI

**Working page**

![Existing: Interest group, working page](../assets/existing/redacted_ig_detail.webp)

**Crash**

![Existing: Interest group, crash](../assets/existing/student_interest-groups_069325d2-a5a4-47fe-a5cc-e16569a9ea08.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Interest group](../assets/proposed/community_interest-group-detail.light.webp)

### Dark theme

![Proposed, dark: Interest group](../assets/proposed/community_interest-group-detail.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Brand new group | This group is just getting started | Its leads are still writing the details. | See learning circles |
| Missing group | We can't find this interest group | It may have been renamed. | All interest groups |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Critical | The page shows "Section Failed to Load" and raw code text. Retry cannot help. | [`interest-group-detail-client.tsx:148`](../../../src/features/interest-groups/components/interest-group-detail-client.tsx#L148); next.config.ts | Allow the media host and render images through one safe component. |
| 2 | High | The title jumps to `text-6xl` on desktop, far larger than any other page. | [`interest-group-detail-client.tsx:183`](../../../src/features/interest-groups/components/interest-group-detail-client.tsx#L183) | Use `PageHeader`. |
| 3 | Medium | Everything stacks in one long column. | [`interest-group-detail-client.tsx:235`](../../../src/features/interest-groups/components/interest-group-detail-client.tsx#L235) | Tabs: About, Circles, People, Projects. |
| 4 | Medium | The Comics page shows its About text twice, one after the other. | Seen | Show the description once. |
| 5 | Medium | The banner says 3 members while the text says 55. | Seen | Label the banner number "on µLearn". |
| 6 | Low | When it fails, nothing leads back to the group list. | Seen | Back link above the error. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 7 | High | **No Join / Leave action on the group page** (IG-D-01). The hero shows member count and status only ([`interest-group-detail-client.tsx:143-222`](../../../src/features/interest-groups/components/interest-group-detail-client.tsx#L143)); nothing indicates whether the viewer is a member or lets them join. | Primary "Join group" button in the hero (→ "Joined ✓ · Leave" menu when member). Signed-out: "Sign in to join". | The cited code is unchanged |
| 8 | Medium | **About is a wall of flattened text that buries every other section** (IG-D-02). The about content (with its sub-headings "What This Community Offers", "Key Areas of Learning", lists of tools) renders as plain paragraphs with list items run together ("…Structural Engineering & Design Construction Management BIM, CAD & Industry Software Surveying…"). `MarkdownRenderer` (lines 239-242) gets text without Markdown structure. No collapse. | Show the first ~4 lines with "Read more"; ask content owners for Markdown (headings, bullet lists) or render line breaks; move "Key areas" into chips. | From the second audit |
| 9 | Medium | **On mobile, office hours and quick links come after all main sections** (IG-D-03). Sidebar column (`lg:col-span-4`, line 420) follows the main column in the DOM, so on mobile/tablet "Quick Links · Office hours Sat 8:00–9:00pm" appears after About, Circles, Prerequisites, Careers and Blogs. | On mobile place a compact "Next office hour" card directly under the hero. | From the second audit |
| 10 | Medium | **Back button uses browser history** (IG-D-05). `onClick={() => router.back()}` labelled "Back to Interest Groups" (lines 83, 133-141). | `<Link href="/dashboard/interest-groups">`. | From the second audit |
| 11 | Low | **Hero: failed cover image, decorative blobs, stat chips that react like buttons** (IG-D-04). The cover image request fails (400 from `/_next/image`) leaving a broken-image glyph in the top-left corner of the hero; two blurred 24rem circles (lines 155-156); member/status chips have `hover:scale-105` (190, 205). "Active · Current Status" adds little. | Hide the `Image` on error; remove blob decorations; remove hover scale from static stats; show status only when not "Active". | From the second audit |
| 12 | Low | **Inconsistent section headings and a help note with no contact** (IG-D-06). Sidebar mixes `h3` cards ("Quick Links") with a big `h2` "Impact projects" in a different style; "Need help or have questions? Reach out to the leads or think tank members." (line 690) has no link or names; the empty circles block is a bare sentence with no "Create a circle" action. | One section-card component for all blocks; link the help note to Community Leads (or Discord channel); add "Start a circle in Civil" in the empty circles state for users with a college. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 13 | Low | **Cover image fails to load and leaves a broken-image glyph** (IG-D-B1). `/_next/image?url=…media-dev.mulearn.org…` returns 400; broken icon visible at the hero corner. Root cause (image domain/optimiser config vs. missing media) not investigated. | Cover image, or no image. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | About ~1,400px; sidebar short and mostly empty beside it. 3,275px tall. |
| Tablet 768×1024 | [DS-16](../shared/app-shell.md); sidebar moves below everything (IG-D-03); 4,563px tall. |
| Mobile 390×844 | Hero compact and fine; About fills ~2,500px; 5,225px tall. | desktop · tablet · mobile.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Back button has an `aria-label` identical to its text (harmless) but is a history action | Source 133-141 | Low | Make it a link |
| Heading levels: sidebar uses `h3` without an `h2` parent; "Impact projects" `h2` styled differently | Automated headings | Low | Consistent `h2` per section |
| White text on hero over an image at 30% opacity; contrast depends on image | Source 144-152 | Medium | Solid overlay ≥ 60% |
| Office-hours status pills borrow low-contrast status classes | Source 110-114, [DS-05](../shared/buttons-and-colour.md) | Low | Proper status tokens |
| Hover scale on static chips without reduced-motion guard | Source 190, 205 | Low | [DS-02](../shared/design-direction.md) |

## Table, modal, sheet or page?

Page with **tabs**, because it is a long read today. People, projects, partners and blogs are cards. No table.

## Data and images kept

Nothing is removed. Cover and icon, name, code, category, members, status, office hours, resources link, about, prerequisites, career opportunities, top blogs, people to follow, mentors, community leads, think tanks, community partners, sponsor, impact projects, office hours sessions, learning circles, join action.

## Field check

22 of the 22 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `Tabs`, `Card`, `Avatar`, `Badge`, `Button`, `QueryErrorState`
- **New shared component:** `RemoteImage` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
