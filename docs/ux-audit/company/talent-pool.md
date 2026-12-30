# Talent pool

| | |
|---|---|
| **Route** | `/dashboard/talent-pool` |
| **Score today** | 5/10 |
| **How it was checked** | browser: company; also opened as a learner, then compared with the second audit you supplied |
| **Findings** | 3 high, 6 medium, 1 low |

Recruiters must read card by card, and learners' personal email addresses are printed on every one.

**What makes this page its own:** People as cards with proof on them: karma, level, college and "open to work", ready to shortlist in one click.

## Existing UI

**Page**

![Existing: Talent pool, page](../assets/existing/company_talent-pool.webp)

**As a learner**

![Existing: Talent pool, as a learner](../assets/existing/student_talent-pool.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Talent pool](../assets/proposed/company_talent-pool.light.webp)

### Dark theme

![Proposed, dark: Talent pool](../assets/proposed/company_talent-pool.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No match | No learners match these filters | Widen the karma or level range. | Clear filters |
| Shortlist empty | You haven't shortlisted anyone yet | Star someone in Discover. | Discover |
| Not verified | The talent pool opens after verification | An admin is reviewing your company. | View application |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Personal email addresses are visible to every company before any contact. | Seen; [`learner-card.tsx:63`](../../../src/features/company-jobs/components/learner-card.tsx#L63) | Keep the data, but show it inside the learner's details after shortlisting. Confirm the rule with the product owner. |
| 2 | Medium | Admin and test accounts with 0 karma appear among learners. | Seen | Sort by karma and available first. |
| 3 | Medium | "Not Available" is the loudest thing on many cards. | [`learner-card.tsx:91`](../../../src/features/company-jobs/components/learner-card.tsx#L91) | Quiet badge. |
| 4 | Low | Labels under 12px. | Measured | 12px minimum. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | High | **Unverified company sees only "Failed to load…" with no explanation** (TP-01). `CompanyAccessGate` checks the actor's role but not company verification (company-access-gate.tsx:31-49). Company job pages wrap content in `CompanyStatusGuard` (e.g. company-jobs-client.tsx:61), which shows a pending/rejected explanation; Talent Pool does not. The API returns 400 and every tab shows a generic error. | Wrap `TalentPoolPageClient` in `CompanyStatusGuard` (same as jobs), and map a 400/403 "company not verified" response to that state in the hook. | From the second audit |
| 6 | High | **Search unlabeled; clear button unnamed** (TP-06). `Input id="talent-search"` placeholder-only (client.tsx:720-728); clear `Button size="icon"` with only an `X` (lines 731-739). | `aria-label="Search learners by name or µID"`, `aria-label="Clear search"`. | From the second audit |
| 7 | Medium | **Sidebar marks the item "locked", but it opens; active locked item is unreadable** (TP-02). The item shows a lock icon (company feature not verified) but still navigates. When active, it renders near-white text (`lab(98)`) on brand blue at `opacity: 0.7` (computed in browser). | Either make locked items non-navigable with a tooltip ("Available after your company is verified") or let them open the pending-state page (TP-01) — but then drop opacity on the active state so text is legible. | From the second audit |
| 8 | Medium | **Lock screen for non-company users is generic and has no h1** (TP-03). "You're not part of a company on muLearn" (company-access-states.tsx:61) — "muLearn" spelling ([DS-24](../shared/states.md)); `h2` only, no page title; doesn't say what Talent Pool is; the only action is "Back to dashboard". | h1 "Talent Pool", one sentence on what it is ("Companies use Talent Pool to find μLearners"), and role-appropriate actions: "Register your company" for anyone, pending invitations (already supported via `CompanyInvitationsPanel`) for invitees. Spell "μLearn". | From the second audit |
| 9 | Medium | **Error states have no Retry** (TP-04). Three hand-built error cards say "Please try again" with no button (client.tsx:377-388, 493-503, 773-783). | `StateDisplay variant="error" action={<Button onClick={refetch}>Retry</Button>}`. | From the second audit |
| 10 | Medium | **Filters menu: sort mixed in, closes after every choice, jargon placeholder** (TP-05). "Sort By" radio group lives inside the "Filters" dropdown (client.tsx:156-171); each selection calls `setOpen(false)` (e.g. line 161, 302) so setting three filters needs three openings; Karma Min/Max are placeholder-only; the achievements select placeholder is "Achievement UUID" (line 310). | Move sort to its own `Select`; render filters as a side panel or a Popover with "Apply / Clear"; labels "Min karma"/"Max karma"; placeholder "Any achievement". | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Company: toolbar fits; error card full width. Learner: centred lock screen. |
| Tablet 768×1024 | Company: toolbar fits (search + Filters); sidebar shows locked company items. No clipping detected. |
| Mobile 390×844 | Learner lock screen fine. Company not tested on mobile. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Search unlabeled, clear unnamed | Automated | High | `aria-label`s |
| Lock screen has no h1 | Automated h1=0 | Medium | h1 |
| Active locked sidebar item: white text on blue at 70% opacity | Computed style | Medium | Remove opacity on active |
| Karma Min/Max placeholder-only | client.tsx:177,190 | Medium | Labels |
| 10px badge/labels | client.tsx:133, 452, 688 | Low | [DS-04](../shared/design-direction.md) |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Shortlist learner | Optional note | Keep; name the learner in the title |

**Drawn above:** Add to Shortlist; Filters.

## Table, modal, sheet or page?

Paged **table** to compare many people at once; filters in a **popover**; Shortlist is a **dialog** with an optional note.

## Data and images kept

Nothing is removed. Discover, Shortlisted and Insights tabs, count, search, filters, and per learner: name, photo, muid, email, karma, level, college, department, class year, interests, availability, profile, shortlist, note.

## Field check

24 of the 26 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** .

## Components

- **Reuse as they are:** `Table`, `SearchBar`, `Select`, `Badge`, `Avatar`, `Dialog`, `Pagination`

[Back to the index](../README.md)
