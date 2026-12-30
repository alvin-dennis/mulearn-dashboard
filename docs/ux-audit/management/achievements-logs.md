# Achievement logs

| | |
|---|---|
| **Route** | `/dashboard/management/manage-achievements/logs` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 10 medium, 2 low |

A sound audit trail that needs clearer filters and failures.

**What makes this page its own:** An audit trail that reads like one: who gave what to whom, in order, with the reason.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Achievement logs, laptop](../assets/existing/code_management_achievements-logs.webp)

**Phone**

![Existing: Achievement logs, phone](../assets/existing/code_management_achievements-logs-phone.webp)

**Tab: audit**

![Existing: Achievement logs, tab: audit](../assets/existing/code_management_achievements-logs.tab-audit.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Achievement logs](../assets/proposed/management_achievements-logs.light.webp)

### Dark theme

![Proposed, dark: Achievement logs](../assets/proposed/management_achievements-logs.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No match | No entries match | Widen the dates or the action. | Clear filters |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | No error state on an audit page: a failure reads as "nothing happened". | [`audit-logs-table.tsx:141`](../../../src/features/achievements/components/audit-logs-table.tsx#L141) | `QueryErrorState`. |
| 2 | Medium | "VC Enabled" is not spelled out in the analytics. | [`achievement-analytics.tsx:169`](../../../src/features/achievements/components/achievement-analytics.tsx#L169) | "Verifiable credential". |
| 3 | Low | Dates lack a time zone. | [`audit-logs-table.tsx:178`](../../../src/features/achievements/components/audit-logs-table.tsx#L178) | "28 Dec 2026, 4:05 PM IST". |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **No page title; default tab is not the logs** (MGT-ACH-LOGS-01). The page renders `Tabs defaultValue="analytics"` with no heading above ([`page.tsx:16-27`](../../../src/app/%28dashboard%29/dashboard/management/manage-achievements/logs/page.tsx#L16)). Admins arrive from a card called "Logs & Analytics" / search entry "Achievement Logs — Audit trail of issued achievements" ([`management-sections.ts:214-221`](../../../src/lib/management-sections.ts#L214)) and land on a catalogue table. The tab is called "Audit", its heading "Audit Logs", and its table "Recent Issued Achievements". | `PageHeader` "Achievement logs"; default to the log view; drive tabs from `?tab=` so they're linkable. Name consistently: tab "Issued log" / "User audit trail" or a single view (see LOGS-02). | File changed since; recheck when you fix it |
| 5 | Medium | **"Analytics" tab is a duplicate of the Achievement List** (MGT-ACH-LOGS-02). The tab shows Total / VC Enabled / "Standard/Classic" counts and the same catalogue table as `/list` (icon, name, type, level based, VC, created) ([`achievement-analytics.tsx:16-23,`](../../../src/features/achievements/components/achievement-analytics.tsx#L16)), from the same `useAchievements()` call. There's no issuance data (issued per achievement, per week, top earners). "Standard/Classic" is simply "not VC". | Move the three counts into the List page header as small stat chips and delete this tab. If analytics is wanted, base it on issued logs: "Issued this week", "Most-issued achievements" (bar list), "Revocations". | The cited code is unchanged |
| 6 | Medium | **Stats mix whole-log and current-page figures** (MGT-ACH-LOGS-03). In the global view, "Total Issued Logs" is the server total, but "Page Unique Recipients" and "Page Unique Achievements" are computed from the 20 rows currently loaded ([`audit-logs-table.tsx:106-123,`](../../../src/features/achievements/components/audit-logs-table.tsx#L106)), so they change when you page and are meaningless as KPIs. The same three cards relabel to Total Actions / Issued / Revoked when a user is selected — the red "Revoked" card also counts `vc_failed` (119-121). | Global view: show only the server total (or get real distinct counts from the API). User view: Issued, Revoked, VC failed as three separate counts. | The cited code is unchanged |
| 7 | Medium | **Sortable headers are clickable `th`s, not buttons** (MGT-ACH-LOGS-04). "Achievement" and "Timestamp" `TableHead`s take `onClick` with `cursor-pointer` but have no button, `tabIndex`, key handler or `aria-sort` ([`audit-logs-table.tsx:351-399`](../../../src/features/achievements/components/audit-logs-table.tsx#L351)); sort direction is a bare ↑/↓ glyph. | Put a `<button type="button">` inside each `th` with `aria-label="Sort by timestamp"` and set `aria-sort="ascending\|descending\|none"` on the `th`. | The cited code is unchanged |
| 8 | Medium | **Raw action keys and truncated, unreadable details** (MGT-ACH-LOGS-05). The action badge prints `issued` / `vc_issued` / `vc_failed` / `revoked` raw, coloured with tinted text ([`audit-logs-table.tsx:438-455`](../../../src/features/achievements/components/audit-logs-table.tsx#L438), [DS-05](../shared/buttons-and-colour.md)). Details shows the first 3 metadata keys, each value cut at 30 chars, inside `max-w-xs truncate` (468-483) — e.g. a revocation reason is unreadable and there's no way to expand it. In the global view the Action column always says "Issued" (497-503), so it carries no information. | Map actions to labels ("Issued", "VC issued", "VC failed", "Revoked") with an icon each; drop the Action column in the global view; make each row expandable (`Collapsible`) or add a "View" button opening a `Sheet` with all metadata as a `dl`. | The cited code is unchanged |
| 9 | Medium | **User search unlabelled and not keyboard-operable** (MGT-ACH-LOGS-06). `<Label>Search User</Label>` isn't tied to the input; dropdown is a plain list with a 150ms blur timer ([`audit-logs-table.tsx:151-217`](../../../src/features/achievements/components/audit-logs-table.tsx#L151)) — identical to MGT-ACH-SIM-02. | Shared `UserSearchCombobox`; or add a `?muid=` filter to the global log search instead of a separate picker. | The cited code is unchanged |
| 10 | Medium | **Failed loads show "No results." / zero stats** (MGT-ACH-LOGS-07). `useAuditLogs`, `useIssuedLogs` ([`audit-logs-table.tsx:72-82`](../../../src/features/achievements/components/audit-logs-table.tsx#L72)) and `useAchievements` ([`achievement-analytics.tsx:26`](../../../src/features/achievements/components/achievement-analytics.tsx#L26)) errors are ignored; the UI shows 0 stats and "No results." ([DS-11](../shared/states.md)). | `SectionErrorFallback`/`InlineErrorFallback` with Retry. | The cited code is unchanged |
| 11 | Low | **Whole section collapses to skeletons on every page change** (MGT-ACH-LOGS-08). When `isLoading` is true the stats, toolbar, table and pagination are all replaced by five skeleton bars ([`audit-logs-table.tsx:250-257`](../../../src/features/achievements/components/audit-logs-table.tsx#L250)). Each new page/per-page/sort is a new query key, so unless the hook uses `placeholderData: keepPreviousData` the toolbar and pagination vanish on every click. | Keep toolbar and pagination mounted; show skeleton rows only inside the table body; use `keepPreviousData`. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 12 | Medium | **Log search only searches the 20 rows on screen** (MGT-ACH-LOGS-B1). The server is called with an empty search ("to avoid server-side search crash", [`audit-logs-table.tsx:76-82`](../../../src/features/achievements/components/audit-logs-table.tsx#L76)) and the text filters only the current page client-side (89-101). Pagination still shows the unfiltered totals, so "No results." appears while 40 pages remain. | Matching logs from the whole history. | The cited code is unchanged |
| 13 | Medium | **Sorting by Achievement (or Timestamp ascending) is undone client-side** (MGT-ACH-LOGS-B2). The server returns name-sorted rows, but the render re-sorts every page by `created_at` descending ([`audit-logs-table.tsx:414-419`](../../../src/features/achievements/components/audit-logs-table.tsx#L414)). The arrow says ↑ while the rows are newest-first; Timestamp ascending is likewise reversed back. | Rows ordered by achievement name. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Fine; Details column capped at `max-w-xs` leaves wide screens unused while truncating content. |
| Tablet 768×1024 | 5-column log table fits; Analytics table (6 columns) inside `ReusableTable`'s own scroll. |
| Mobile 390×844 | `TabsList` `w-full max-w-md grid-cols-2` fits. Log table wrapper is `rounded-2xl border overflow-hidden` ([`audit-logs-table.tsx`](../../../src/features/achievements/components/audit-logs-table.tsx)); shadcn `Table` adds its own `overflow-auto`, so it scrolls sideways with no visible scrollbar ([DS-01](../shared/design-direction.md), [DS-14](../shared/tables.md)). Timestamps "dd MMM yyyy, HH:mm:ss" wrap to 2–3 lines. Recommend row cards: achievement + action chip; "to Name (MuID) · by X"; relative time. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| No `h1`; Analytics tab has no heading above its stats | [`page.tsx:16-27`](../../../src/app/%28dashboard%29/dashboard/management/manage-achievements/logs/page.tsx#L16) | Medium | `PageHeader` |
| Click-only sortable `th`s, no `aria-sort` | [`audit-logs-table.tsx:351-399`](../../../src/features/achievements/components/audit-logs-table.tsx#L351) | Medium | Buttons + `aria-sort` |
| Unlabelled user search, no combobox semantics | [`audit-logs-table.tsx:151-217`](../../../src/features/achievements/components/audit-logs-table.tsx#L151) | Medium | Shared combobox |
| Action badge colour-coded tinted text ([DS-05](../shared/buttons-and-colour.md)) | [`audit-logs-table.tsx:438-455`](../../../src/features/achievements/components/audit-logs-table.tsx#L438) | Medium | Labels + icons, AA colours |
| Analytics search unlabelled | [`achievement-analytics.tsx:209-214`](../../../src/features/achievements/components/achievement-analytics.tsx#L209) | Low | `aria-label` |

## Modals and sheets

**Drawn above:** Issue Verifiable Credential.

## Table, modal, sheet or page?

**Timeline** with filters and paging; one entry opens in a **sheet**.

## Data and images kept

Nothing is removed. Person, achievement, action, by whom, date, reason, credential link; filters; export; analytics (Total, VC Enabled, Standard, Name, Type, Level Based, Created On).

## Field check

16 of the 17 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Details.

## Components

- **Reuse as they are:** `Table`, `SearchBar`, `Select`, `Badge`, `Sheet`, `QueryErrorState`

[Back to the index](../README.md)
