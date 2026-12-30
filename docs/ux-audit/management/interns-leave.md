# Leave reviews

| | |
|---|---|
| **Route** | `/dashboard/management/manage-interns/leave-reviews` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 2 high, 7 medium, 3 low |

A clean queue under council-themed wording.

**What makes this page its own:** One request at a time with its dates drawn on the week, so a decision takes one look.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Leave reviews, laptop](../assets/existing/code_management_interns-leave.webp)

**Phone**

![Existing: Leave reviews, phone](../assets/existing/code_management_interns-leave-phone.webp)

**Dialog: Evaluate Leave Request**

![Existing: Leave reviews, dialog: evaluate leave request](../assets/existing/code_management_interns-leave.modal-evaluate.webp)

**Dialog: Evaluate Leave Request**

![Existing: Leave reviews, dialog: evaluate leave request](../assets/existing/code_management_interns-leave.modal-view.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Leave reviews](../assets/proposed/management_interns-leave.light.webp)

### Dark theme

![Proposed, dark: Leave reviews](../assets/proposed/management_interns-leave.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| All clear | No leave requests waiting | Past requests are in the next tab. | All requests |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | "Reason for Respite" and "Council Review Note". | app/(dashboard)/dashboard/management/manage-interns/leave-reviews. Also in the second audit (MGT-INT-LEAVE-06) | "Reason" and "Note to the intern". |
| 2 | High | No error state. | [`leave-reviews-client.tsx:249`](../../../src/app/%28dashboard%29/dashboard/management/manage-interns/leave-reviews/leave-reviews-client.tsx#L249) | `QueryErrorState`. |
| 3 | Medium | Start, End and Days take three columns. | [`leave-reviews-client.tsx:299`](../../../src/app/%28dashboard%29/dashboard/management/manage-interns/leave-reviews/leave-reviews-client.tsx#L299) | One Dates cell. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **Queue opens on "All Leaves", not on pending requests** (MGT-INT-LEAVE-01). `statusFilter` defaults to `"ALL"` (`leave-reviews-client.tsx:41`), while the `SelectValue` placeholder says "Pending" (`:314`). No pending count is shown. | Default to `PENDING`, show the pending count in the header (`Leave Reviews · 4 pending`), and use status as underline tabs (`Pending (4) \| Approved \| Rejected \| Cancelled \| All`) like the Mentor and Company verification tabs. | The cited code is unchanged |
| 5 | Medium | **Search and status filter silently reset each other** (MGT-INT-LEAVE-02). Typing in search sets status back to ALL (`:268-269`); choosing a status clears the search (`:306-307`). This is a workaround because the backend has no status filter and status is sent through `search` (`:85-87`). | Until the API supports `status`, disable the other control with helper text ("Clear search to filter by status") instead of silently wiping it; long-term add a server `status` param. | From the second audit |
| 6 | Medium | **Ad-hoc header: `h2`, Trophy icon, no back navigation** (MGT-INT-LEAVE-03). `<h2 className="text-2xl …"><Trophy className="w-10 h-10 text-warning"/>Leave Reviews</h2>` (`:249-252`); no `h1`, no `PageHeader` ([DS-03](../shared/design-direction.md)), no link back to Manage Interns. A trophy has no relation to leave. | `PageHeader` with title "Leave reviews", description "Approve or reject leave requests from interns.", plus the shared intern sub-nav proposed in MGT-INT-02 (or at least a "← Manage Interns" link). Use `CalendarOff` if an icon is wanted. | From the second audit |
| 7 | Medium | **Reject has no required reason and no confirmation; decision buttons hand-styled** (MGT-INT-LEAVE-04). Reject and Approve fire immediately with an optional note (`leave-evaluate-dialog.tsx:270-297`). Both are `variant="outline"` with custom `border-destructive text-destructive hover:text-white …` / `border-success text-success …` classes (`:280`, `:294`); success-coloured text on white is low contrast ([DS-05](../shared/buttons-and-colour.md)). No "Processing…" label while pending. | Require a note for Reject (inline `FormMessage` "Add a reason the intern will see"), use `Button variant="destructive"` / default, show spinner text while `isPending`. | The cited code is unchanged |
| 8 | Medium | **Review-note textarea has no programmatic label** (MGT-INT-LEAVE-05). `<Label>Review Notes / Feedback</Label>` has no `htmlFor` and the `Textarea` has no `id` (`leave-evaluate-dialog.tsx:221-230`); the label is visual only. Search input on the page is placeholder-only (`leave-reviews-client.tsx:264-273`, [DS-15](../shared/forms.md)). | `<Label htmlFor="leave-review-note">` + `<Textarea id="leave-review-note">`; `aria-label="Search leaves by name or MUID"` on search. | The cited code is unchanged |
| 9 | Low | **Inconsistent controls vs sibling pages (no rows-per-page, h-12 inputs, colour-coded options)** (MGT-INT-LEAVE-07). `perPage` is fixed at 10 with an unused setter (`:45`); inputs/selects are `h-12 … rounded-md` (`:272`, `:284`, `:312`) vs `h-10 rounded-xl` on Manage Interns; status options and trigger are colour-coded text (`:54-60`, `:323-339`, [DS-05](../shared/buttons-and-colour.md)); the leave-type chip in the dialog duplicates Badge classes on a `div` incl. focus-ring styles (`leave-evaluate-dialog.tsx:121`). | One shared intern toolbar (search + filters + rows-per-page, `h-10`), neutral select text, real `Badge`. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 10 | Medium | **List API errors render as an empty table** (MGT-INT-LEAVE-B2). Only `data`/`isLoading` are read (`:82`); no error boundary on this page and no global query error handler, so `Table` shows "No data to display" ([DS-11](../shared/states.md); same pattern as MGT-INT-B4). | Error state with retry. | From the second audit |
| 11 | Low | **Search fires a request on every keystroke** (MGT-INT-LEAVE-B1). `searchText` is passed straight into `useManageLeaves` (`leave-reviews-client.tsx:87`) with no `useDebounce`; 7 requests, results flicker. | Debounced query (as on Manage Interns/Tasks/Timesheets). | The cited code is unchanged |
| 12 | Low | **Date-only values parsed as UTC can show the previous day west of UTC** (MGT-INT-LEAVE-B3). `new Date(data)` on a `YYYY-MM-DD` string is UTC midnight, then `toLocaleDateString` shows Nov 30 (`leave-reviews-client.tsx:147`, `:161`; `leave-evaluate-dialog.tsx:133`, `:144`). Timesheets already uses `new Date(\`${data}T00:00:00\`)` (`timesheets-client.tsx:212`). Unlikely for IST users, hence Low. | Dec 1. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Search (max-w-xl) + team (w-48) + checkbox + status (w-48) in one row. 7 columns + actions fit. |
| Tablet 768×1024 | Filter row stacks (`lg:flex-row`); team/status keep fixed `w-48`, fine. Table scrolls horizontally with hidden scrollbar ([DS-01](../shared/design-direction.md), [DS-14](../shared/tables.md)). |
| Mobile 390×844 | Fixed `w-48` selects + checkbox wrap unevenly; table horizontal scroll only, no card layout; "Evaluate" button `h-7.5` (~30 px, [DS-09](../shared/forms.md)). Dialog content has `max-h-[60vh]` scroll, OK. |

Recommended: below `md`, card per request (name + status chip; dates · days · type) with full-width "Review" button.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Sort header not keyboard-operable | `leave-reviews-client.tsx:376-383` | Medium | See MGT-INT-04 |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Review leave | Reason and note | Same fields, plain labels |

**Drawn above:** Reject this request?.

## Table, modal, sheet or page?

**ReviewDesk** for pending requests, paged **table** for the rest; rejection reason in a **dialog**.

## Data and images kept

Nothing is removed. Intern, muid, team, leave type, start and end dates, duration, reason, status, review note, reviewed by and on; search, status, include former.

## Field check

20 of the 23 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Evaluate Leave Request; Reason for Respite.

## Components

- **Reuse as they are:** `Tabs`, `Table`, `Badge`, `Dialog`, `Textarea`, `QueryErrorState`
- **New shared component:** `ReviewDesk` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
