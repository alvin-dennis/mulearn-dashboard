# Projects

| | |
|---|---|
| **Route** | `/dashboard/projects` |
| **Score today** | 6/10 |
| **How it was checked** | browser: learner, new-project dialog, then compared with the second audit you supplied |
| **Findings** | 3 high, 7 medium, 3 low |

Real, interesting student work inside identical orange and black cards.

**What makes this page its own:** A showcase wall: every project keeps its own art, with votes and comments on one line.

## Existing UI

**Page**

![Existing: Projects, page](../assets/existing/student_projects.webp)

**New project**

![Existing: Projects, new project](../assets/existing/student_projects.modal1.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Projects](../assets/proposed/learner_projects.light.webp)

### Dark theme

![Proposed, dark: Projects](../assets/proposed/learner_projects.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No match | No projects match | Try another search. | Clear search |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | All cards share one cover, so projects cannot be told apart at a glance. | Seen | Use the project's own cover or logo on a plain card. |
| 2 | Medium | Votes appear twice on each card, once as "01 Vote". | [`project-card.tsx:221`](../../../src/features/projects/components/project-card.tsx#L221) | One vote button with a plain number. |
| 3 | Medium | Dates read 11/15/2026. | Seen | 15 Nov 2026. |
| 4 | Medium | The wizard opens with focus on the "Details" step icon. | Seen | Focus the Title field. |
| 5 | Low | "Cancel" is purple gradient text. | Seen | The `plain` button variant. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 6 | High | **Tablet: toolbar overflows — "Add Project" clipped, search squeezed to "Search pr"** (PROJ-01). The header keeps title + search + sort + button on one row from `sm` up (`sm:flex-row`, projects-listing-page.tsx:119) while the sidebar takes 240px ([DS-16](../shared/app-shell.md)). The automated check found the toolbar and button extending to x=810 on a 768px viewport. | Stack toolbar under the title below `lg` (`lg:flex-row`), or move "Add Project" next to the title and let search take the full row. | From the second audit |
| 7 | High | **Tablet: fixed-ratio cards cut off votes and comments** (PROJ-02). The card is `aspect-[8/7]` with content absolutely positioned (`absolute inset-0 flex flex-col`, project-card.tsx:164, 183) and `overflow-hidden`. At ~205px wide there is no room for the bottom stats row. | Let the card size to content (`min-h` instead of `aspect`), and use 1 column at `md` while the sidebar is open. | From the second audit |
| 8 | Medium | **Two upvote buttons per card, and padded "01 Vote"** (PROJ-03). The top-right pill (`↑ 1`) and the bottom "01 Vote" are both buttons named "Upvote project" that do the same thing (project-card.tsx:210-225 and :304-325). Counts are zero-padded ("01", "09"). | Keep one upvote toggle (bottom-left, with label "Upvote (6)") and show the count plainly; remove `pad2`. | From the second audit |
| 9 | Medium | **Dark-only, identical cards with low-contrast text** (PROJ-04). Every card is the same near-black folder with an orange radial glow, "fixed dark-only treatment, theme-independent" (project-card.tsx:165-170). In light mode the page becomes a wall of black tiles; nothing differentiates projects except the tiny logo. Description `text-white/45` on `#171717` computes to ≈4.5:1 (borderline fail for 12.5px text); creator/date caption is 11px. | Theme-aware `Card` with the project cover/screenshot (the detail modal already has screenshots) or logo, title, one-line description at `text-muted-foreground`, 2–3 tech chips, maker avatars, upvote + comment counts. | From the second audit |
| 10 | Medium | **No filtering (upstream #435)** (PROJ-05). Only search and sort exist (projects-listing-page.tsx:120-152). Projects carry skills ("Built with: Flutter, FastAPI, UI Design" in the modal) but they can't be filtered; there's no "My projects" view on this page. | Add a "Tech" multi-select and a "Mine / All" toggle; keep sort. | From the second audit |
| 11 | Medium | **Project details are modal-only — not linkable or shareable** (PROJ-06). `detailId` is local state (projects-listing-page.tsx:50, 223-233); opening a project doesn't touch the URL. | Sync `?project=<id>` (or a `/dashboard/projects/[id]` page with the modal as an intercepted route). | From the second audit |
| 12 | Low | **Inconsistent dates and empty banner band in the modal** (PROJ-07). Cards show `toLocaleDateString()` → "11/16/2026" (US order on an Indian product) once older than 30 days (project-card.tsx:111); the modal shows "Nov 16, 2026". The modal reserves ~160px for a banner and shows an empty pink gradient when none exists. | Use one formatter (`format(date, "d MMM yyyy")`) and hide the banner when there's no image. | From the second audit |
| 13 | Low | **"(12 total)" inside the h1, page-level `<main>`** (PROJ-08). The count is part of the PageHeader title node (projects-listing-page.tsx:108-117), so the h1 reads "Projects (12 total)". The page wraps itself in `<main>` (:104) inside the layout's `<main>` ([DS-07](../shared/app-shell.md)). | Put the count in `description` or a badge outside the h1; use `<div>` for the page wrapper. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 3 columns, 12 cards, page 1,540px. OK, visually heavy. |
| Tablet 768×1024 | Toolbar overflow (PROJ-01) and clipped card footers (PROJ-02). |
| Mobile 390×844 | Toolbar stacks with full-width Add Project (good); 12 cards ≈ 3,760px. One logo failed to render in the capture (blank tile on "KSRTC Seat Tracker") — likely lazy image timing. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Card is `role="button"` containing other buttons and a link (nested interactive) and its accessible name is the whole card text ("1 Meera Balakrishnan 11/16/2026 Student Bus Pass W…") | Browser focus trace; project-card.tsx:154-163 | Medium | Make the title an `<a>`/`<button>` with a stretched pseudo-element; keep vote/link outside it. Better than [DS-17](../shared/app-shell.md) (it is focusable) but still noisy. |
| Duplicate "Upvote project" buttons | :221, :312 | Medium | One control (PROJ-03). |
| 9–11px text (status badge, creator) | :260, :292 | Low | ≥12px ([DS-04](../shared/design-direction.md)). |
| Description ≈4.5:1 on dark | :297 | Low | `text-white/65`. |
| Search and sort have `aria-label`s — good | :125, :140 | — | Keep (reference pattern for other pages). |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| New Project | Four steps: Details, Media & Links, Team, Review | Keep; focus Title, show "0 of 50" as "50 more characters" |
| Project details | Description, links, team, comments | Keep; put Vote and links at the top |
| Delete project | Names the project | Keep |

**Drawn above:** New Project; Sign to Text (ISL); Sign to Text: discussion and makers; Discard new project?.

## Table, modal, sheet or page?

**Cards** with cover art, paged. Create is a four-step **dialog**; details open in a **dialog**.

## Data and images kept

Nothing is removed. Total count, search, sort, and per project: logo, title, description, author, date, votes, comments, options; form: title, description, visibility, media, links, team.

## Field check

29 of the 37 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Oldest; Most voted; Archived — hidden, kept for reference; Team members can be added after saving; Description Preview; About; Sign in to leave a comment; Project options.

## Components

- **Reuse as they are:** `Card`, `Avatar`, `Button`, `StepperHeader`, `MarkdownEditor`, `Dialog`, `Pagination`

[Back to the index](../README.md)
