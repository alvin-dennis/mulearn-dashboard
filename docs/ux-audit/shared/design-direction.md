# Design direction

| | |
|---|---|
| **Applies to** | all pages |
| **How it was checked** | Browser and code |
| **Findings** | 3 high, 7 medium, 3 low |

What to aim for, so fixes add up to one recognisable product instead of 140 separate tidy-ups. µLearn already owns something generic dashboards do not: the Kerala campus art on Profile and the blue-hoodie student in the empty states. Build on those.

**Keep:** The Bricolage-style display headings, the hoodie character, the campus illustration, and the µ mark.

**What makes this page its own:** The dashboard speaks the same language as the new mulearn.org: black and blue headlines, sparkles, a soft blue glow, 01–04 paths and the µLearn characters.

## Existing UI

This is a pattern used across many pages. The page docs hold the screenshots.

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Design direction](../assets/proposed/shared_design-direction.light.webp)

### Dark theme

![Proposed, dark: Design direction](../assets/proposed/shared_design-direction.dark.webp)

## Style rules

| Element | Rule |
|---|---|
| Page title | Bricolage Grotesque, two tones: black, with one or two words in blue |
| Primary action | Filled blue pill, `#0961f5` with a white label. One per area |
| Numbers | Pale blue panel, `#e6effe`, with numbers in `#0852d1` |
| Order | Numbered 01 to 05 path, used only where order matters |
| Clusters | Coder, Maker, Creative and Manager each keep one colour, always with the name written |
| Karma | Always the amber chip |
| Events | 4:5 posters in lists, a wide banner on the event page |
| People and companies | Always a photo or logo. Initials only when there is none |
| Radius | Pill for buttons and tabs, 16px for cards, 24px for hero areas |
| Smallest text | 12px. Body is 14px or larger |

## Contrast, measured

WCAG AA asks for 4.5 or more for normal text.

| Text on background | Theme | Ratio |
|---|---|---|
| White on `#0961f5` (buttons) | Both | 5.20 |
| `#0852d1` on white (links) | Light | 6.64 |
| `#0852d1` on `#e6effe` (numbers panel) | Light | 5.78 |
| `#5a6473` on `#e6effe` (quiet text) | Light | 5.18 |
| `#6ea8ff` (blue part of headings) | Dark | 7.77 |
| `#8bbcff` (links, on page and on cards) | Dark | 9.58 and 8.70 |

`#0961f5` on `#e6effe` is 4.49 and just fails, which is why numbers use the darker blue. Status, cluster and karma chips all measure 5 or more in both themes.



## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Several visual styles compete: glossy blue buttons, pastel gradient cards, black-and-orange project cards, grey tiles, purple gradient text. | Seen across Search, Projects, Home and Interest Groups | One look, taken from the new mulearn.org: two-tone headings, one brand blue, pill buttons and pale blue number panels. Other colours only carry meaning. |
| 2 | High | Colour carries no meaning: every person on Search gets a random pastel. | Seen | Use the four real clusters (Coder, Maker, Creative, Manager) as the only card colours, the same everywhere. |
| 3 | Medium | Large empty stat cards fill first screens with zeros. | Seen on Profile, Campus, Company | Before there is data, show the next useful step in that space. |
| 4 | Medium | Three-in-a-row icon cards repeat on seven or more hub pages. | Seen on Company; code on Management | Lists with counts and direct actions. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | High | **Scrollbars are hidden app-wide** (DS-01). `globals.css` sets `* { scrollbar-width: none; -ms-overflow-style: none }` and `::-webkit-scrollbar { display: none }`. | Delete the global rule. Where a hidden scrollbar is truly wanted (chip rails), use a `.scrollbar-none` utility *and* a fade-edge affordance. Use Radix `ScrollArea` (already installed) for the sidebar and card lists. | Applies to many pages |
| 6 | Medium | **No reduced-motion support; global smooth scrolling** (DS-02). `globals.css` (keyframes `floatY`, `rocks`, `ufoFloat`, `twinkle`, `scroll-left/right` marquees, `lc-*`, `shimmer`), hover-lift cards, tours | Wrap decorative animations in `@media (prefers-reduced-motion: no-preference)`, set `scroll-behavior: auto` under `reduce`, and use Tailwind `motion-safe:` on hover lifts. This is required by the project's own baseline ("animations respect prefers-reduced-motion"). | Applies to many pages |
| 7 | Medium | **The heading scale is broken and page titles are inconsistent** (DS-03). The base layer gives `h1`–`h4` a fixed `line-height: 41px` (so an `h4` is 14px text on 41px lines), then every page overrides sizes differently (15+ `h1` styles). Many pages have **no `h1`** because the title is a shadcn `CardTitle` (which renders a `div`; e.g. `url-shortener-view.tsx:119`, `channel-page.tsx:198`, `roles-table.tsx:185`, `affiliation-view.tsx:143`) or an `h2`. The crawl found `h1=0` on the Mentor home, company Mentors and Tasks, public profile, μJourney user view, the 404 page and the forgot/reset password pages on mobile. Card titles on dashboards are bold `div`s, so outlines jump `h1` → `h3`. | One type scale in tokens (Display 32/40, H1 24/32, H2 18/28, H3 16/24, Body 14/20, Caption 12/16). The base layer sets line-heights proportionally. Every page renders `PageHeader` (which owns the single `h1`). `CardTitle` becomes `h2` by default with an `asChild` escape. | Applies to many pages |
| 8 | Medium | **Micro type below 12px** (DS-04). The browser probe on the Learner home counted 20 visible text nodes under 12px. The codebase has 250+ uses of `text-[9px]`/`[10px]`/`[11px]`. | 12px minimum for any text, 14px for chips and interactive labels. Remove the 9/9.5/10px sizes from the codebase. | Applies to many pages |
| 9 | Medium | **Tokens bypassed: radius, shadow and colour sprawl** (DS-08). App-wide (see §3) | Define a 3-step radius scale (`sm 6px` inputs/chips, `md 10px` buttons, `lg 16px` cards), 2 elevations (`shadow-sm` resting, `shadow-md` overlays), and status/brand tokens ([DS-05](../shared/buttons-and-colour.md), [DS-18](../shared/buttons-and-colour.md)). Add a Biome lint rule or grep check in CI that bans raw hex values and Tailwind palette classes in `src/features/**`. | Applies to many pages |
| 10 | Medium | **Decorative gradients, monograms and glows (the "template" look)** (DS-13). Search (Learners/Mentors), Interest Groups list, IG detail (blurred blobs past the viewport), Learning Circle (blobs at `-right-6 -top-6`), home calendar circles, coloured rgba glow shadows | Reserve colour for meaning (status, category dot, brand primary). Replace gradient cards with white `Card` + 1px border; replace monograms with real avatars or 40px initials. Remove blobs. Problem Statements is the in-repo reference for a calm card list. | Applies to many pages |
| 11 | Low | **Emoji used as icons** (DS-12). Register role cards (🎓👨‍🏫🤝🏢), onboarding (✨📋💻🛠️📊🎨🎯💼), mentor tier cards | Lucide icons in a 40px tinted square (the pattern already used on home cards). | Applies to many pages |
| 12 | Low | **Small inconsistencies that add up** (DS-34). Four back-link styles: ghost `router.back()` button, 13px "‹ Back" text, outlined "Back to Circles" pill, "Back to Circle" pill. Two "μ" characters: "µVerse" uses the micro sign U+00B5 and "μJourney" uses Greek mu U+03BC (`nav-config.ts:266` vs `:343`). The codebase mixes them (~40 lines micro sign, ~61 lines Greek mu), so a tab can read "Connect Discord \| µLearn \| μLearn". Search clear buttons are icon-only and unnamed (`jobs-page-client.tsx:257-266`, `talent-pool-client.tsx:731-739`). "Sessions" means four things: learner requests (`/sessions`), mentor sessions, admin session verification and IG office hours. Half-retired routes are still live and still have learner tour steps: Courses (removed from nav in `3cdbb26c`), Jobs (nav and quick action commented out, but job notifications still link there), Sessions (nav commented out, no access rule) and Reports (nav item deleted in `c53a2e34`, no access rule, open to all roles). Mixed dates: "11/16/2026" (`toLocaleDateString()`) vs "Nov 16, 2026" (date-fns). Naming drift: one feature is called "Job Management", "Manage Jobs & Gigs", "Jobs" and "Company Jobs"; Task Requests is also "My Tasks"; "Manage Events" sits under Management, not Company. Inline `fontFamily: var(--font-inter)` overrides in the learning-circle feature (`circle-card.tsx:273`, `pending-invites.tsx:41-46`, `invite-link-view.tsx:100`). Detail pages have static titles ("Event Details", "Campus Details", "Problem Statement") instead of `generateMetadata` with the item name. URL state: Search, Projects and Leaderboard sync filters to the URL; Events, Problem Statements and Weekly Twitches don't. Project details and the PS preview are modal-only (not shareable). `StateDisplay` default copy ("Nothing here. Yet. Curiosity doesn't always find answers…") is left on ~16 of 55 `no-results` uses. The 404 "broken moon" art is reused for permission states. Orphan routes with no nav entry or link: `/dashboard/company`, `/dashboard/mentor/opportunities`, `/dashboard/learning-circle/invites` (its only link is hidden from users without a college). Search toolbars don't wrap on mobile (`office-hours-cards`, `gys-cards` squeeze the input to "Search sessi"). Registration and edit forms validate differently (`register.schema.ts:148` founded year has no minimum; the edit form requires ≥ 1800, so saved data blocks the edit stepper; see [Edit company profile](../company/profile-edit.md)). | Pick one version of each and use it everywhere. | Applies to many pages |
| 13 | Low | **Theme-blind surfaces in dark mode** (DS-35). Projects cards hard-coded dark; event hero and card scrim use `bg-foreground`, so they become pale blocks in dark mode; logo tagline nearly invisible | Use `bg-card` / `bg-black/60` overlays, not `foreground`; test every new surface in both themes. | Applies to many pages |

## Components

- **Reuse as they are:** Everything in `components/ui`. The proposals in this audit keep those components and their props.
- **New shared component:** The µLearn set (`PageHero`, `StatPanel`, `Steps`, `PosterCard` and others), described in [the component guide](component-guide.md)

[Back to the index](../README.md)
