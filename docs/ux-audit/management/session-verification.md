# Session verification

| | |
|---|---|
| **Route** | `/dashboard/management/session-verification` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 2 high, 6 medium, 3 low |

A tidy queue with a good search message. Failures are silent.

**What makes this page its own:** Sorted by what starts soonest, because a session approved after it began helps nobody.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Session verification, laptop](../assets/existing/code_management_session-verification.webp)

**Phone**

![Existing: Session verification, phone](../assets/existing/code_management_session-verification-phone.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Session verification](../assets/proposed/management_session-verification.light.webp)

### Dark theme

![Proposed, dark: Session verification](../assets/proposed/management_session-verification.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| All clear | No sessions waiting | Approved sessions are in the next tab. | Scheduled |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | No error state. | app/(dashboard)/dashboard/management/session-verification | `QueryErrorState`. |
| 2 | Medium | A session starting soon looks the same as one next month. | app/(dashboard)/dashboard/management/session-verification | Sort by start time; "Starts tomorrow" in amber. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | High | **Admins decide without seeing the session; dialog doesn't name it** (MGT-SVER-01). Rows offer only Approve / Reject / Cancel (`admin-session-verification-page.tsx:187-250`) — no View. The dialog shows just "Approve Session" / "Reject Session" / "Cancel Session" and, for recurring sessions, a series checkbox (`approve-session-dialog.tsx:96-125`); no title, mentor, time, description, agenda or meeting link. The table shows title, mentor, IG, mode and start time only (`:100-107`). | Add a View `RowActionButton` opening a `Sheet` with all session fields and Approve/Reject in its footer; in the dialog add `DialogDescription`: "“{title}” by {mentor} · {starts_at}". | The cited code is unchanged |
| 4 | Medium | **Reject and Cancel have no reason field** (MGT-SVER-02). The dialog form contains only `apply_to_series` (`approve-session-dialog.tsx:72-77`, `:105-122`); reject/cancel send only a status (`:80-90`). | Required "Reason (shared with the mentor)" `Textarea` with `FormMessage` for reject/cancel; optional note for approve. | The cited code is unchanged |
| 5 | Medium | **"Cancel" and "Cancel Session" side by side in the cancel dialog** (MGT-SVER-03). Footer renders an outline "Cancel" (dismiss) next to a destructive "Cancel Session" (`approve-session-dialog.tsx:54-59`, `:126-142`). | Dismiss button "Keep session" (or "Back"); action "Cancel session"/"Unpublish session". | The cited code is unchanged |
| 6 | Medium | **Three action icons on every row, mostly disabled; bespoke buttons instead of `RowActionButton`** (MGT-SVER-04). Approve/Reject/Cancel always render; Approve/Reject are disabled unless PENDING, Cancel unless SCHEDULED (`:194-249`), so on the Rejected tab every row shows three dimmed icons. Buttons are hand-built `Tooltip` + `Button` with raw `text-emerald-600 hover:bg-emerald-50` (`:200`), duplicating `RowActionButton`. | Render only the actions valid for the row's status, via `RowActionButton`. | From the second audit |
| 7 | Low | **Raw palette status colours, emoji, 10 px chip** (MGT-SVER-05). `STATUS_STYLES` uses `emerald/amber/blue/stone/rose-100/700` (`:41-52`); stat icon tiles likewise (`:416`, `:422`, `:428`); Pending count badge `bg-blue-50 text-blue-700` (`:462`); recurring chip is `text-[10px] h-4 … bg-blue-50` with a "🔄" emoji (`:135-140`) ([DS-04](../shared/design-direction.md), [DS-08](../shared/design-direction.md), [DS-12](../shared/design-direction.md)). | `Badge` variants on tokens (`warning`, `success`, `destructive`, `secondary`); `Repeat` lucide icon + "Recurring" at `text-xs`. | From the second audit |
| 8 | Low | **Header, padding and stats diverge from the rest of Management** (MGT-SVER-06). Root `div` adds `p-6` (`:378`) on top of the layout's `p-2 md:p-3` ([`dashboard-content.tsx:36`](../../../src/components/layout/dashboard-content.tsx#L36)); header is ad-hoc (`:381-389`); local `StatCard` (`:70-96`) duplicates the shared one; stat cards repeat the tab counts and omit Cancelled (`:411-430`); no back link. | Remove `p-6`; `PageHeader` + breadcrumb; either drop the stat row (counts on tabs are enough) or use `ui/stat-card`. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 9 | Medium | **"Apply to entire series" stays ticked for the next session** (MGT-SVER-B1). `ApproveSessionDialog` stays mounted (`admin-session-verification-page.tsx:534-539`); its `useForm` defaults are applied once (`approve-session-dialog.tsx:72-77`) and never reset, so the previous choice carries over and the next action may hit a whole series. - Fix: `form.reset({ apply_to_series: false })` when `open`/`session.id` changes. | Checkbox starts unticked. | The cited code is unchanged |
| 10 | Medium | **API errors render as "No sessions found."** (MGT-SVER-B3). Only `data`/`isLoading` are read; the empty branch (`:263-269`) tells admins there is nothing to review ([DS-11](../shared/states.md)). Stat cards fall back to 0 (`:351-374`). | Error state. | From the second audit |
| 11 | Low | **Search fires four list requests per keystroke** (MGT-SVER-B2). Four `useAdminSessions` queries (pending, scheduled, rejected, all) all depend on undebounced `search` (`:316-344`, `:399-405`). | One debounced request for the visible tab. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Header + search row, 3 stat cards, tabs, 6-column table — fits. |
| Tablet 768×1024 | Table wrapped in `min-w-[800px]` inside `overflow-x-auto` (`:273-274`) plus `Table`'s own scroll container → nested horizontal scroll with hidden scrollbars ([DS-01](../shared/design-direction.md), [DS-14](../shared/tables.md)). |
| Mobile 390×844 | Good: tabs become a full-width `Select` (`:435-452`). Stat cards stack 1-col (~3×80 px) before content; table is 800 px wide; action icons 32 px ([DS-09](../shared/forms.md)). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Search input has `id` but no label | `admin-session-verification-page.tsx:394-397` | Medium | `aria-label="Search sessions"` |
| Mobile tab `Select` unlabeled | `:437-441` | Low | `aria-label="Session status"` |
| Positive: action buttons have `aria-label`s | `:203`, `:221`, `:240` | — | Keep |

## Modals and sheets

**Drawn above:** Reject this session?; Cancel or unpublish session.

## Table, modal, sheet or page?

**ReviewDesk**; reject reason in a **dialog**.

## Data and images kept

Nothing is removed. Title, Mentor, Interest Group, Mode, Starts At, Status, series; approve one or the whole series, reject, cancel or unpublish.

## Field check

20 of the 21 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Starts At.

## Components

- **Reuse as they are:** `Table`, `SearchBar`, `Tabs`, `Badge`, `Sheet`, `ConfirmDialog`, `QueryErrorState`
- **New shared component:** `ReviewDesk` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
