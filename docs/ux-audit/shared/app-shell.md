# Sidebar, top bar and menus

| | |
|---|---|
| **Applies to** | every signed-in page |
| **Score today** | 5/10 |
| **How it was checked** | browser: all four personas, desktop, mobile and dark |
| **Findings** | 6 high, 7 medium, 5 low |

Stable and familiar, but the loudest thing on every page is Logout, and people lose their place on any detail page.

**Keep:** Notification empty state, theme toggle, role-aware sections.

**What makes this page its own:** Level badge and karma progress live in the top bar for learners only, and the current section stays lit on every inner page.

## Existing UI

**Logout confirm**

![Existing: Sidebar, top bar and menus, logout confirm](../assets/existing/flows_logout-confirm.webp)

**Notifications**

![Existing: Sidebar, top bar and menus, notifications](../assets/existing/flows_notifications-popover.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Sidebar, top bar and menus](../assets/proposed/shared_app-shell.light.webp)

### Dark theme

![Proposed, dark: Sidebar, top bar and menus](../assets/proposed/shared_app-shell.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | A full-width red Logout button is always on screen, and Logout is also in the avatar menu. In light mode its label is black on red. | [`button.tsx:15`](../../../src/components/ui/button.tsx#L15) uses `text-mulearn-whitish`, not found in globals.css | Keep Logout in the avatar menu only. |
| 2 | High | Nothing is highlighted on detail pages because the active check needs an exact path match. | Seen on event, circle, campus and problem pages | Match by path prefix, longest match first. |
| 3 | High | On a 900px-high screen the mentor and company menus are cut off behind the fixed footer. The first item under Company is half hidden. | Seen | Let the whole sidebar scroll, and shrink the footer to Settings. |
| 4 | Medium | Thirteen top-level items of equal weight. µVerse leads to a "coming soon" page. | [`nav-config.ts`](../../../src/lib/nav-config.ts) | Group as Learn, Community, Opportunities. Keep µVerse, marked "Soon". |
| 5 | Medium | Pages with no menu entry: Jobs and Sessions for the learner. | Learner menu compared with routes opened | Link Jobs and Courses under Opportunities, Sessions under Community. |
| 6 | Medium | A company account shows a learner level badge and karma bar. | Seen | For company accounts, show verification status beside it and make the badge smaller. |
| 7 | Low | The collapse control is an X, which reads as close. "Url Shortner" is misspelled. Two items share the book icon. | [`nav-config.ts`](../../../src/lib/nav-config.ts) | Panel icon; "Short links"; a lightbulb for Problem Statements. |
| 8 | Low | "lvl1" is 10px at 3.76:1 and the footer line is about 9px. | Measured | 12px minimum and 4.5:1. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 9 | High | **Tablet keeps the full desktop sidebar** (DS-16). At 768px the sidebar stays expanded at 240px (31% of the width). On Events the filter dropdown is cut at the right edge and the remaining filters are unreachable; the automated check found toolbar elements extending to x=1188 on a 768px viewport, inside containers that clip. | Collapse to the icon rail at 768–1279px by default (the `collapsible="icon"` mode already exists; ), and let toolbars wrap (`flex-wrap`) instead of overflowing. | Applies to many pages |
| 10 | High | **Clickable cards aren't links** (DS-17). Three different non-link patterns, none of which is a real link: - IG cards are a `<button>` calling `router.push` with an `h3` inside (`interest-group-card.tsx:27-84`). Keyboard-operable, but there's no link semantics or new tab. - Event cards are an `<article>` with a full-card overlay `<button>`, named "View event details" on every card. - Project cards are `role="button" tabIndex=0`: the accessible name is the whole card's text, and the card contains nested buttons (two upvote buttons). - Learning-circle cards are a `<Link>` with a "+" join button nested inside it (`circle-card.tsx:311-332`). - The automated check found no `<a href>` to the detail route on the IG and Events lists. | Wrap the card title in `<Link>` with a stretched-link overlay (`after:absolute after:inset-0`) so the whole card is clickable but only one tab stop exists. Secondary buttons inside get `relative z-10`. | Applies to many pages |
| 11 | High | **Sidebar locks are cosmetic and mean two different things** (DS-26). Locked **mentor** rows are `aria-disabled` spans: not focusable, and the reason only appears as a tooltip when the sidebar is collapsed. - Locked **company** rows are still `<Link>`s, shown only with a lock icon and `opacity-70`, so screen readers get no locked state. - Neither has a matching page gate. Mentor Sessions and Task Requests open fully, with active "Create" buttons, from the URL, Home cards or profile links. The pending Company account reached Manage Problem Statements with an active "New Problem Statement" button. - A row that is both locked and active is unreadable (muted text on 70%-opacity brand blue). | The page is the gate ([DS-24](../shared/states.md) `AccessState`). Sidebar rows stay focusable links with `aria-describedby` → "Available after approval", plus a visible "Pending" chip instead of a lone lock icon. | Applies to many pages |
| 12 | Medium | **Landmarks: `<main>` wraps the header and sidebar; no skip link** (DS-07). Probe on `/dashboard`: `mains: 2` (nested), `mainContainsHeader: true`, `skipLink: false`. Source: `src/app/(dashboard)/layout.tsx` wraps `AppTopbar`, `AppSidebar` and content in `<main>`, and `DashboardContent` adds another. Some pages add a third (`events-client.tsx:190`, `projects-listing-page.tsx:104`). | `<div>` as the outer wrapper → `<header>` (top bar) + `<nav aria-label="Main">` (sidebar) + a single `<main id="content">`. Add a "Skip to content" link as the first focusable element. | Applies to many pages |
| 13 | Medium | **Sidebar information architecture and states** (DS-10). 1. Duplicate labels across sections: "Interest Groups" (learner + management), "Problem Statements" (learner + company/admin), "Weekly Twitches" (learner + management). Some share the same icon. 2. `BookOpen` is used for Learning Circle, Problem Statements and the admin Problem Statements row, so in the collapsed sidebar two adjacent items look identical. 3. Typo "Url Shortner" (`nav-config.ts`). 4. Logout appears twice (a full-width red button in the sidebar and in the avatar menu), and is the most prominent element in the sidebar. Both open an extra "Are you sure?" dialog. 5. **Signed-out visitors see "Settings" and the red "Logout" button** in the sidebar on public pages. 6. Footer text at 9px (version, copyright); group labels 11px at 70% opacity. 7. Active state matches exact URLs only (`app-sidebar.tsx:93-97`), so nested routes (`/settings/organization`, `/edit-ig/[id]`, `/intern/*`) highlight nothing. | Rename to disambiguate ("Interest Groups" vs "Manage IGs"; "Problem Statements" vs "Manage statements"), give each item a unique icon (`CircleDot` / `Users2` for circles, `Lightbulb` for statements), and fix the typo. Move Logout into the avatar menu only (no confirmation; logout is cheap to undo by logging in). Hide account items when signed out. Use prefix matching for the active state. Minimum 12px labels. | Applies to many pages |
| 14 | Medium | **The role workspace is buried at the bottom of the sidebar** (DS-27). At 1440×900 the Mentoring label sits at y=668 and the fixed sidebar footer starts at about y=676, so a mentor's own tools are invisible without scrolling, and the scrollbar is hidden ([DS-01](../shared/design-direction.md)). At 768px the active item is cut in half. | Order groups by role. The primary role's workspace comes directly under Home, and learner items collapse into a "Learn" group for non-learner roles. | Applies to many pages |
| 15 | Medium | **A permanent Connect-Discord bar overlays content** (DS-28). The bar is fixed to the bottom with no close button. - It covers a stat card on mobile, "Profile Settings" on desktop and the μJourney empty-state text. - Its copy "Link your accounts to continue" implies a block that doesn't exist. - It also shows to signed-out visitors (`user.data` undefined is treated as not connected) and to pending companies. | An inline, dismissible card on Home and Profile only ("Connect Discord to earn karma for community activity · Connect · Not now"). Show it only to signed-in learners. | Applies to many pages |
| 16 | Low | **Page titles repeat the brand** (DS-22). 18 pages incl. Login, Register, Forgot/Reset password, Onboarding, Dashboard home ("Dashboard \| μLearn \| μLearn") | Remove the suffix from page metadata. | Applies to many pages |
| 17 | Low | **Every page fires failing role-irrelevant requests** (DS-23). All pages: `400 GET /api/v1/dashboard/company/profile/` for non-company users. Mentor sessions: `400 /mentor/status/`, `403 /mentor/tasks/ig-dropdown/` on every page. | Gate these hooks on role (`enabled:`) at their call sites. Backend side: not investigated. | Applies to many pages |
| 18 | Low | **Learner-only UI is shown to every role** (DS-33). Top-bar XP/level bar (`GameProgressBar`, "lvl1 0/20") for Mentor and Company; Problem Statements "Participating" tab and solver CTAs, Leaderboard, μJourney links for Company | Gate learner gamification on the learner role; the company sidebar gets only company items plus shared discovery. | Applies to many pages |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Logout confirm | Shows a red trash can and "Are you sure you want to log out?" | Remove the confirm: logging out is harmless and reversible |
| Avatar menu | Profile, Settings, Logout | Keep; this becomes the only Logout |
| Notifications popover | Good empty state | Add Mark all read and a link to all notifications |

## Data and images kept

Nothing is removed. Every current menu item, level badge, theme switch, notifications, avatar menu, version and copyright.

## Components

- **Reuse as they are:** `Sidebar`, `DropdownMenu`, `Popover`, `Avatar`, `VersionBadge`

[Back to the index](../README.md)
