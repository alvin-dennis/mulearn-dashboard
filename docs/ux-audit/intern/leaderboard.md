# Intern leaderboard

| | |
|---|---|
| **Route** | `/dashboard/intern/leaderboard` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 3 high, 6 medium, 4 low |

A podium plus a table that repeats the same people. It already marks your own row as "You"; keep that.

**What makes this page its own:** Same podium as the main leaderboard, with your own place written in the headline.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Intern leaderboard, laptop](../assets/existing/code_intern_leaderboard.webp)

**Phone**

![Existing: Intern leaderboard, phone](../assets/existing/code_intern_leaderboard-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Intern leaderboard](../assets/proposed/intern_leaderboard.light.webp)

### Dark theme

![Proposed, dark: Intern leaderboard](../assets/proposed/intern_leaderboard.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| New season | No top interns yet | Finish a task to appear here. | Tasks |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | No error state: a failure looks like an empty board. | [`intern-leaderboard-client.tsx`](../../../src/app/%28dashboard%29/dashboard/intern/leaderboard/intern-leaderboard-client.tsx) | `QueryErrorState`. |
| 2 | Medium | "Compete with others and earn rewards." names no reward. | [`intern-leaderboard-client.tsx:371`](../../../src/app/%28dashboard%29/dashboard/intern/leaderboard/intern-leaderboard-client.tsx#L371) | "Karma earned from intern tasks". |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | High | **Whole page is replaced by a spinner on every search, page or page-size change** (INT-LB-01). `if (isPodiumLoading \|\| isBoardLoading) return <Spinner …h-[80vh]>` ([`intern-leaderboard-client.tsx:194-200`](../../../src/app/%28dashboard%29/dashboard/intern/leaderboard/intern-leaderboard-client.tsx#L194)). `useLeaderboard` has no `placeholderData: keepPreviousData` ([`use-intern.ts:406-411`](../../../src/features/intern/hooks/use-intern.ts#L406)), so each new `page`/`search`/`page_size` key is "loading" again. | Add `placeholderData: keepPreviousData` to `useLeaderboard`. Gate the full-page spinner on the **first** load only (`isPodiumLoading`). Show a small inline spinner (or `Table isLoading`) while `isFetching`. | Rechecked in today's code: still there |
| 4 | Medium | **Perpetually pulsing "You are ranked" banner** (INT-LB-02). The rank banner has `animate-pulse` permanently ([`intern-leaderboard-client.tsx:440`](../../../src/app/%28dashboard%29/dashboard/intern/leaderboard/intern-leaderboard-client.tsx#L440)), plus `mb-12` and a `rounded-full` pill. | Remove `animate-pulse`. Show the viewer's rank as a highlighted sticky row at the top of the table, or as a static `Card` with rank, karma and "x karma to next rank". | The cited code is unchanged |
| 5 | Medium | **One leaderboard, four names** (INT-LB-03). `h1` "Reward Leaderboard" with "Compete with others and earn rewards" ([`intern-leaderboard-client.tsx:370-371`](../../../src/app/%28dashboard%29/dashboard/intern/leaderboard/intern-leaderboard-client.tsx#L370)). The tab title is "Intern Leaderboard" ([`page.tsx:5`](../../../src/app/%28dashboard%29/dashboard/intern/leaderboard/page.tsx#L5)). The home card says "Top Interns · All-time Hall of Fame" with a "Full Board" button, and the KPI says "Global Rank". | Use "Intern leaderboard" for the `h1`, tab, home card and button ("View full leaderboard"). Change the description to "Ranking of active interns by intern karma." Only mention rewards if they are listed. | The cited code is unchanged |
| 6 | Medium | **No error state** (INT-LB-08). No `isError` branch. If the leaderboard request fails, the podium renders nothing (`if (!user) return null`, 284), the banner says "You are ranked #- with 0 karma" (226-227, 443-445), and the table shows "No data to display" ([`Table.tsx:305-309`](../../../src/components/dashboard/table/Table.tsx#L305)). | On error, render `SectionErrorFallback`/`InlineErrorFallback` with a retry in place of podium + table, and hide the rank banner. | The cited code is unchanged |
| 7 | Low | **Heading levels do not reflect structure** (INT-LB-04). h1 → podium names as `h3` (332) → "Rankings" `h3` (458). No `h2` anywhere. | Add `h2` "Top 3" (replacing the green "Top 3 Interns" chip, line 420) and `h2` "Rankings". Make podium names `p` with `font-semibold`. | From the second audit |
| 8 | Low | **Decorative podium outweighs the data** (INT-LB-05). Gradient card, two 384px topographic SVG backgrounds, blurred glows behind avatars, ribbon medals with drop shadow, avatars up to 128px, `-translate-y-6` for first place ([`intern-leaderboard-client.tsx:288-330,`](../../../src/app/%28dashboard%29/dashboard/intern/leaderboard/intern-leaderboard-client.tsx#L288)). The "Top 3 Interns" chip is success-green text on a 15% tint (420). | Keep the podium, but drop the topo SVGs and glows, cap avatars at 80px (center) and 64px (sides), and use the neutral `Badge` for the label. | The cited code is unchanged |
| 9 | Low | **Inline CSS hack targets markup that does not exist** (INT-LB-06). A `<style>` block hides `.leaderboard-table [class*="md:hidden"] div.mb-3 > div > p:first-child` ([`intern-leaderboard-client.tsx:453-457`](../../../src/app/%28dashboard%29/dashboard/intern/leaderboard/intern-leaderboard-client.tsx#L453)). The shared `Table.tsx` has no `md:hidden` element (0 matches), so the rule is dead. It also shows the table has no mobile card layout (see [DS-14](../shared/tables.md)). | Delete the `<style>` block. With 3 columns (Rank, Name, Karma) the table fits at 390px, so no card layout is needed. | The cited code is unchanged |
| 10 | Low | **Table rows not linked to profiles, unlike the podium; column mislabelled** (INT-LB-07). Podium cards link to `/profile/{muid}` ([`intern-leaderboard-client.tsx:186,`](../../../src/app/%28dashboard%29/dashboard/intern/leaderboard/intern-leaderboard-client.tsx#L186)). Table rows do not. The column is labelled "Username" (243) but shows `full_name` (210). | Rename the column "Intern". Wrap the name in `Link href={/profile/${muid}}`. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 11 | High | **Search box clears itself after every search** (INT-LB-B1). The results are filtered by "anu" but the input is empty, and the clear (×) button is gone, so the user cannot see or clear the active filter. Typing more starts a new search from scratch, and focus is lost mid-typing. | The input keeps "anu" and the filtered results show beneath it. | The cited code is unchanged |
| 12 | Medium | **Page 1 shows fewer rows than requested and the counter is wrong** (INT-LB-B2). Page 1 shows 7 rows (or fewer), while the footer says "Showing 1 to 10 out of N−3" (`totalCount = count − 3`, 515-523). `totalPages` still comes from the server's unadjusted count (514), so the counter, row count and page count disagree. | 10 rows per page and an accurate "Showing x to y of z". | The cited code is unchanged |
| 13 | Medium | **Karma "sort" button does nothing** (INT-LB-B3). `onClick={() => {}}`, so nothing happens. The button is also icon-only with no `aria-label`. | The table re-sorts, or no control is shown. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Podium ~400px tall before the table (INT-LB-05). Banner pulses (INT-LB-02). |
| Tablet 768×1024 | Podium avatars switch to `md:` sizes (96/128px); three columns with `gap-12` fit. TableTop puts search and rows-per-page in one row only at `lg` ([`TableTop.tsx:87`](../../../src/components/dashboard/table/TableTop.tsx#L87)). |
| Mobile 390×844 | Podium shrinks (64/80px avatars, `gap-4`) and names truncate at 100–120px (335-336). The banner `px-8` pill may wrap to two lines inside `rounded-full`. The 3-column table fits. Pagination stacks ([`pagination.tsx:38`](../../../src/components/dashboard/table/pagination.tsx#L38)). The user's own row may be several pages away, with no "jump to me". |

Recommended: drop the banner pill on mobile and pin the viewer's row as the first table row with a "You" badge.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Icon-only sort button, no accessible name, no action | intern-leaderboard-client.tsx:496-505 | Medium | Remove it, or implement sorting with `aria-label="Sort by karma"` + `aria-sort` on the `th` |
| Search input has no label (placeholder only); clear × button has no `aria-label` | SearchBar.tsx:76-95 | Medium | `aria-label="Search interns"`; `aria-label="Clear search"` (see [DS-15](../shared/forms.md)) |
| Table avatar images have no `alt` (`AvatarImage` without alt) | intern-leaderboard-client.tsx:252 | Low | `alt=""` (decorative, name is adjacent) |
| Rank 1 karma in `text-warning`; "Top 3" chip success on tint | 344, 420 | Medium | See [DS-05](../shared/buttons-and-colour.md) |

## Table, modal, sheet or page?

**Podium** plus a paged **table**. No dialog.

## Data and images kept

Nothing is removed. Your rank and karma, top three with photos, rank, name, muid, team, karma, status.

## Field check

5 of the 8 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Username; Reward Leaderboard; Rankings.

## Components

- **Reuse as they are:** `PageHeader`, `Table`, `Badge`, `Tabs`, `QueryErrorState`

[Back to the index](../README.md)
