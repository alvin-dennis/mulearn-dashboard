# My team

| | |
|---|---|
| **Route** | `/dashboard/intern/team` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 3 medium, 3 low |

A simple, sensible list that handles errors and marks the lead.

**What makes this page its own:** Faces first: the Lead stands at the top, then everyone you can ask for help.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: My team, laptop](../assets/existing/code_intern_team.webp)

**Phone**

![Existing: My team, phone](../assets/existing/code_intern_team-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: My team](../assets/proposed/intern_team.light.webp)

### Dark theme

![Proposed, dark: My team](../assets/proposed/intern_team.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No team | You're not in a team yet | Your coordinator will add you. | none |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | "No members found." covers both an empty team and no search match. | [`my-team-client.tsx:86`](../../../src/app/%28dashboard%29/dashboard/intern/team/my-team-client.tsx#L86) | Two messages, with Clear search. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 2 | Medium | **Back button exists only here, and is a link wrapped around a button** (INT-TEAM-01). `<Link href="/dashboard/intern"><Button>← Back</Button></Link>` ([`my-team-client.tsx:34-38`](../../../src/app/%28dashboard%29/dashboard/intern/team/my-team-client.tsx#L34)). No other intern sub-page has a back affordance. | Remove it once the intern sidebar group exists (INT-HOME-01). Or add a shared breadcrumb "Intern › My team" to `InternPageHeader` (eyebrow slot) for every sub-page. If a back link stays, use `<Button asChild variant="ghost"><Link …>Intern dashboard</Link></Button>`. | The cited code is unchanged |
| 3 | Medium | **Plain-text error and empty states, with no retry** (INT-TEAM-02). The error is a red centred `<p>` with the API message (78-83). The empty state is "No members found." (84-87), whether or not a search is active ([`my-team-client.tsx`](../../../src/app/%28dashboard%29/dashboard/intern/team/my-team-client.tsx)). | Error → `StateDisplay variant="error"` with `onRetry={refetch}`. Empty with search → `StateDisplay variant="no-results"`. Empty without search → "You're not on a team yet. Your intern lead assigns teams." | The cited code is unchanged |
| 4 | Low | **Page heading carries a code badge and no description** (INT-TEAM-03). The `h1` content is `{team.name}` plus a `Badge` with `team.code` inside the heading element ([`my-team-client.tsx:43-52`](../../../src/app/%28dashboard%29/dashboard/intern/team/my-team-client.tsx#L43)), and there is no `description`. While data loads, the heading says "My Team" and then changes to the team name. | `eyebrow="My team"`, `title={team.name}`, `description={`Team code ${team.code} · ${count} members`}`. Remove the right-hand count slot. | The cited code is unchanged |
| 5 | Low | **Member cards are dead ends** (INT-TEAM-04). Cards are static `div`s ([`my-team-client.tsx:94-123`](../../../src/app/%28dashboard%29/dashboard/intern/team/my-team-client.tsx#L94)). The leaderboard links interns to `/profile/{muid}` ([`intern-leaderboard-client.tsx:186`](../../../src/app/%28dashboard%29/dashboard/intern/leaderboard/intern-leaderboard-client.tsx#L186)). | Wrap each card in `Link href={/profile/${encodeURIComponent(m.muid)}}` with a focus ring and hover border. | The cited code is unchanged |
| 6 | Low | **Lead badge relies on warning-colour text; initials logic** (INT-TEAM-05). The "Lead" badge is `text-warning border-warning/30` ([`my-team-client.tsx:116-121`](../../../src/app/%28dashboard%29/dashboard/intern/team/my-team-client.tsx#L116)) (see [DS-05](../shared/buttons-and-colour.md)). The avatar fallback takes the first two characters of the full name ("PR" for "Priya Raman", 104), not initials, unlike other avatars (e.g. [`intern-header.tsx:136-142`](../../../src/features/intern/components/intern-header.tsx#L136)). | Use the neutral `Badge variant="secondary"` with the Crown icon. Compute initials from word starts, as the intern header does. | File changed since; recheck when you fix it |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 2-column member grid. The search is capped at `max-w-xl`. Fine. |
| Tablet 768×1024 | Same 2 columns. Fine. |
| Mobile 390×844 | 1 column. Names truncate without a tooltip (108). The pagination block stacks. Fine overall. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Search input placeholder-only | 63-71 | Medium | `aria-label="Search team members"` ([DS-15](../shared/forms.md)) |
| Results not announced after search | 89-125 | Low | `aria-live="polite"` count ("6 members") |

## Table, modal, sheet or page?

**Cards**, paged: a team is people, not rows. No dialog.

## Data and images kept

Nothing is removed. Team name and code, member name, photo, muid, Lead mark.

## Field check

0 of the 1 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** My Team.

## Components

- **Reuse as they are:** `Table`, `SearchBar`, `Avatar`, `Pagination`, `QueryErrorState`, `StateDisplay`

[Back to the index](../README.md)
