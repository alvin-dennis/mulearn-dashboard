# Learning Circles

| | |
|---|---|
| **Route** | `/dashboard/learning-circle` |
| **Score today** | 5/10 |
| **How it was checked** | browser: learner, create dialog, then compared with the second audit you supplied |
| **Findings** | 3 high, 8 medium, 4 low |

The cards hide what matters (how to join, where it is) and repeat what does not.

**What makes this page its own:** The study-group illustration sets the mood, and every card shows real faces before you join.

## Existing UI

**Page**

![Existing: Learning Circles, page](../assets/existing/student_learning-circle.webp)

**Create**

![Existing: Learning Circles, create](../assets/existing/student_learning-circle.modal1.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Learning Circles](../assets/proposed/community_learning-circles.light.webp)

### Dark theme

![Proposed, dark: Learning Circles](../assets/proposed/community_learning-circles.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No match | No circles match | Try another name, topic or organization. | Clear search |
| My Circles is empty | You haven't joined a circle yet | Pick one below or start your own. | All Circles |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Joining is an unlabelled "+" in the corner and acts at once, with no confirmation. | [`circle-card.tsx:323`](../../../src/features/learning-circle/components/circle-card.tsx#L323); seen | A labelled Join button, then an Undo in the toast. |
| 2 | Medium | The organisation name is cut mid-word, with no ellipsis. | Seen | Wrap to two lines. |
| 3 | Medium | Empty circles say "0 members" and "No members" side by side. | [`circle-card.tsx:180`](../../../src/features/learning-circle/components/circle-card.tsx#L180) | Say it once. |
| 4 | Medium | Two card styles on one page. | Seen | One. |
| 5 | Low | Create uses native selects and capital labels. | [`create-circle-modal.tsx:148`](../../../src/features/learning-circle/components/create-circle-modal.tsx#L148) | `Combobox` with search; sentence-case labels. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 6 | High | **One-click "+" joins a circle: unlabelled per circle, no confirmation, nested in the card link** (LC-01). A 32px "+" button calls `joinCircle.mutate` immediately ([`circle-card.tsx:259-263,`](../../../src/features/learning-circle/components/circle-card.tsx#L259)). Every button has the same name "Join circle". It sits inside the card `<Link>` (266), so a `<button>` is nested in an `<a>`. | Text button "Join" (or "Request to join") placed outside the link (card as a `div` with a stretched title link), `aria-label="Join {circle.title}"`, toast with Undo, and show "Joined ✓" state on cards the user belongs to. | The cited code is unchanged |
| 7 | High | **Users without a college get a non-actionable orange sentence instead of Create/Invites** (LC-02). `if (!hasUserOrg) return <div className="text-sm text-warning">Please link a college to your profile to create learning circles</div>` ([`learning-circle-header.tsx:57-63`](../../../src/app/%28dashboard%29/dashboard/learning-circle/learning-circle-header.tsx#L57)). It also removes the "Invites (n)" link, which has nothing to do with colleges. | Always render "Invites (n)". Render "Create Circle" disabled with a tooltip/popover: "Add your college in Profile → Edit profile to create circles" + link. Hide Create for Company role. | The cited code is unchanged |
| 8 | Medium | **Card footer: duplicated "0 members · No members", org names cut mid-word, colour-coded counts** (LC-03). For empty circles the footer shows "0 members" *and* the avatar slot's "No members" ([`circle-card.tsx:170-182,`](../../../src/features/learning-circle/components/circle-card.tsx#L170)). Org name is truncated ("St. Josephs College of Engine…", on tablet just "St"). Member count colour changes per category. | One line "0 members"; org on its own line (`line-clamp-1` with full name in `title`), or use the short code; neutral colour for counts; add meeting cadence / next meeting if available. | The cited code is unchanged |
| 9 | Medium | **Tablet: category pills wrap to two lines and pagination wraps** (LC-05). With the 240px sidebar ([DS-16](../shared/app-shell.md)), "QUANTUM TECHNOLOGIES" and "PROJECT MANAGEMENT" pills wrap inside their rounded pill, pushing the "+" out of alignment; the pagination's "Next" drops to a new line under "Previous / Page 1 of 2". | `whitespace-nowrap truncate max-w-[70%]` on the pill; keep pagination on one row (icon buttons on narrow widths); fix [DS-16](../shared/app-shell.md). | From the second audit |
| 10 | Medium | **Create Circle dialog: mixed controls, single-option org not preselected, generic errors** (LC-06). Native `<select>`s for Interest group and Organization while the page uses Radix; Organization has one option ("SJC", the code rather than the college name) but still requires picking it; uppercase 12px labels with no required markers; title/description use `z.string().min(1)` without messages, so the error text is Zod's default; description max is 500 here but 1000 in the edit schema ([`circle.schema.ts:154-174`](../../../src/features/learning-circle/schemas/circle.schema.ts#L154)). | Radix `Select` (or `Combobox` with search for 23 IGs); preselect the only organization and show its full name; "Required" markers and friendly messages ("Give your circle a title"); align description limit; show a character counter. | The cited code is unchanged |
| 11 | Low | **Decorative template styling with per-category colours** (LC-04). Gradient background, watermark icon, two blurred blobs (`-right-6 -top-6`, flagged by the automated overflow check, contained by `overflow-hidden`), coloured 3px underline, hover lift ([`circle-card.tsx:266-295`](../../../src/features/learning-circle/components/circle-card.tsx#L266)). | Neutral cards, category shown by the existing pill only. | The cited code is unchanged |
| 12 | Low | **Empty state invites creation but has no Create button** (LC-07). "Be the first to create a Learning Circle…" with no `action` ([`circle-list.tsx:177-188`](../../../src/features/learning-circle/components/circle-list.tsx#L177)). "My Circles" empty also says this instead of "You haven't joined any circles yet". | Add the Create button (or "Browse all circles" on My Circles) as the state action. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 13 | Medium | **Invites link hidden for users without a college** (LC-B1). Only the orange "Please link a college…" sentence; `/dashboard/learning-circle/invites` is unreachable from the UI. | "Invites (n)" visible (invitations don't depend on a college). | From the second audit |
| 14 | Medium | **Failed circle requests render as the normal empty state** (LC-B2). `circle-list.tsx` never reads the query error; "No Learning Circles Yet — Be the first…" shows ([DS-19](../shared/states.md)). | Error state with Retry (as `IgCircleList` does). | From the second audit |
| 15 | Low | **Create and edit allow different description lengths** (LC-B3). A description edited to 900 chars could never be entered at creation; may also mismatch the backend. | Same limit. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 3 columns; fine apart from LC-03 truncation. |
| Tablet 768×1024 | [DS-16](../shared/app-shell.md); header actions squeeze the description into 3 lines; pills wrap; org reduced to "St"; pagination wraps (LC-05). |
| Mobile 390×844 | Actions move under the header (good); 1 column; 3,162px tall; Create dialog fits. | desktop · tablet · mobile · mobile create · filter open · company · enabler.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| `<button>` nested inside the card `<a>`; identical "Join circle" names | Browser Tab trace + labels; source 266, 311-325 | High | LC-01 |
| Search input is placeholder-only | Automated `unlabeled` (all roles) | High | `aria-label="Search circles"` (as `IgCircleList` does) |
| Filter `SelectTrigger` has no accessible name beyond its value | [`circle-list.tsx:165-168`](../../../src/features/learning-circle/components/circle-list.tsx#L165) | Medium | `aria-label="Filter circles"` |
| Card titles are `h4` directly under the `h1` | Automated headings | Low | `h2`/`h3` |
| 11px org/category text; coloured count text on pastel gradients | Source 351-358; [DS-04](../shared/design-direction.md)/[DS-05](../shared/buttons-and-colour.md) | Medium | ≥ 12px, neutral text |
| Focus is visible on links and buttons | Browser trace: ring present on all | — | Keep |
| No-college warning `text-warning` orange on white | Mentor screenshot; [DS-05](../shared/buttons-and-colour.md) | Medium | Use an `Alert` with sufficient contrast |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Create Learning Circle | Interest group, organisation, title, description | Keep the dialog; preselect the person's campus |

**Drawn above:** Create Learning Circle.

## Table, modal, sheet or page?

**Cards**, paged. Create stays a **dialog**: four short fields.

## Data and images kept

Nothing is removed. Invites count, create, search, filter; per circle: group, title, organisation, member count, faces, join.

## Field check

10 of the 11 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** You have.

## Components

- **Reuse as they are:** `PageHeader`, `Card`, `Badge`, `Avatar`, `Button`, `Combobox`, `Dialog`

[Back to the index](../README.md)
