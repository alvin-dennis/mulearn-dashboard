# Leave

| | |
|---|---|
| **Route** | `/dashboard/intern/leave` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 9 medium, 3 low |

Balances and history are both here. The form and list compete for space.

**What makes this page its own:** Three plain counters show the days you've used, and the form works out the length for you.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Leave, laptop](../assets/existing/code_intern_leave.webp)

**Phone**

![Existing: Leave, phone](../assets/existing/code_intern_leave-phone.webp)

**Tab: request history**

![Existing: Leave, tab: request history](../assets/existing/code_intern_leave.tab-request-history.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Leave](../assets/proposed/intern_leave.light.webp)

### Dark theme

![Proposed, dark: Leave](../assets/proposed/intern_leave.dark.webp)

The API returns only days **used**, not a yearly allowance, so the page must not show "days left".

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No history | No leave history found | Your requests and decisions appear here. | Apply for leave |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | "Please fill in all required fields." does not say which. | [`intern-leave-client.tsx:78`](../../../src/app/%28dashboard%29/dashboard/intern/leave/intern-leave-client.tsx#L78) | Mark the empty field. |
| 2 | Medium | The number of days is not shown while choosing dates. | [`intern-leave-client.tsx:82`](../../../src/app/%28dashboard%29/dashboard/intern/leave/intern-leave-client.tsx#L82) | "Duration: 3 days", live. The API returns days used, not days left, so the page must not promise a balance. |
| 3 | Medium | There are two leave forms: here and an unused dialog. | [`leave-form-dialog.tsx:134`](../../../src/features/intern/components/leave-form-dialog.tsx#L134) | Use the shared dialog in both places. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **Form labels are not associated with their controls** (INT-LEAVE-01). `<Label>` elements have no `htmlFor`, and the inputs have no `id`: Leave Type, Start Date, End Date, Reason ([`intern-leave-client.tsx:423-425,`](../../../src/app/%28dashboard%29/dashboard/intern/leave/intern-leave-client.tsx#L423)). | Move the form to `react-hook-form` + `Form`/`FormField`/`FormLabel`/`FormMessage`, as the Monthly Review form does. At minimum add `id="leave-start"` with `htmlFor="leave-start"`, and so on for each field. | The cited code is unchanged |
| 5 | Medium | **The apply form is tied to the "Leave Balance" tab** (INT-LEAVE-02). The form is rendered **outside** `Tabs` but only when `activeTab === "balance"` ([`intern-leave-client.tsx:398`](../../../src/app/%28dashboard%29/dashboard/intern/leave/intern-leave-client.tsx#L398)). On "Request History" it vanishes. On "Leave Balance" it sits below the balance cards and a divider. | Drop the tabs. Put a header action `Button` "Apply for leave" that opens a `Dialog` (reuse `LeaveFormDialog`), then show balance cards and history on one page. Or use two columns at `lg`: form on the left, balance + history on the right. | The cited code is unchanged |
| 6 | Medium | **"Leave Balance" shows only days used** (INT-LEAVE-03). Each balance card shows only `USED: {used}` ([`intern-leave-client.tsx:212-214`](../../../src/app/%28dashboard%29/dashboard/intern/leave/intern-leave-client.tsx#L212)). There is no allowance and no remaining days. The API type comment says the endpoint returns "approved leave days used per type" ([`api.types.ts:331`](../../../src/features/intern/types/api.types.ts#L331)). | If no allowance exists, rename the section "Leave used" and show "3 days used" in sentence case. If an allowance exists, show "3 of 6 days used" with a `Progress` bar. | File changed since; recheck when you fix it |
| 7 | Medium | **Cancel request is one click, with no confirmation** (INT-LEAVE-04). "Cancel" calls `cancelLeaveMutation.mutate(id)` directly ([`intern-leave-client.tsx:71-73,`](../../../src/app/%28dashboard%29/dashboard/intern/leave/intern-leave-client.tsx#L71)), using the `destructive` variant (see [DS-06](../shared/buttons-and-colour.md): its text colour token is undefined). | Wrap it in `ConfirmDialog` ("Withdraw this sick-leave request for 12–14 Jan?", confirm "Withdraw request"). Rename the button "Withdraw" so it is not confused with dismissing a dialog. | The cited code is unchanged |
| 8 | Medium | **Validation errors appear only as toasts** (INT-LEAVE-05). Missing fields and end-before-start both call `toast.error` ([`intern-leave-client.tsx:77-84`](../../../src/app/%28dashboard%29/dashboard/intern/leave/intern-leave-client.tsx#L77)). No field is highlighted. Server errors are also toasts ([`use-intern.ts:370-376`](../../../src/features/intern/hooks/use-intern.ts#L370)). | Show inline `FormMessage` under each field. Set `aria-invalid` on errored fields and focus the first one. | File changed since; recheck when you fix it |
| 9 | Medium | **Seven-column history table on small screens; reviewer note hidden or styled as an error** (INT-LEAVE-06). Seven columns in `overflow-x-auto` ([`intern-leave-client.tsx:238-252`](../../../src/app/%28dashboard%29/dashboard/intern/leave/intern-leave-client.tsx#L238)) with the scrollbar hidden (see [DS-01](../shared/design-direction.md), [DS-14](../shared/tables.md)). The Reason cell is `max-w-xs truncate` and the reviewer note is nested inside it (307-316), so a long reason pushes the note out of view. The note is always `text-destructive/80`, even on APPROVED requests (313). | Below `md`, render each request as a card: line 1 type + status chip, line 2 "12–14 Jan · 3 days", line 3 reason (2-line clamp), reviewer note in `text-muted-foreground` with a "Reviewer:" label, and a Withdraw button. On desktop, merge Start/End/Duration into one "Dates" column (5 columns). | The cited code is unchanged |
| 10 | Medium | **Full-page spinner when paging history** (INT-LEAVE-08). `useLeaveRequests` has no `keepPreviousData` ([`use-intern.ts:355-360`](../../../src/features/intern/hooks/use-intern.ts#L355)), so each Next/Prev click sets `isHistoryLoading`, and the whole page becomes an 80vh spinner ([`intern-leave-client.tsx:103-111`](../../../src/app/%28dashboard%29/dashboard/intern/leave/intern-leave-client.tsx#L103)). | Add `placeholderData: keepPreviousData`. Show the full-page spinner only on first load and a row skeleton inside the table after that. Use the shared `Pagination` component. | File changed since; recheck when you fix it |
| 11 | Low | **Raw enum values shown as UI text** (INT-LEAVE-07). The type badge prints `req.leave_type` ("SICK", "CASUAL") and the status badge prints `req.status` ("PENDING") ([`intern-leave-client.tsx:279,`](../../../src/app/%28dashboard%29/dashboard/intern/leave/intern-leave-client.tsx#L279)). Status chips use tinted warning/success text (255-263, see [DS-05](../shared/buttons-and-colour.md)). | Map to "Sick", "Casual", "Emergency" and "Pending", "Approved", "Rejected", "Withdrawn". | The cited code is unchanged |
| 12 | Low | **Two separate leave forms; copy names the wrong reviewer** (INT-LEAVE-09). The inline form here duplicates [`leave-form-dialog.tsx`](../../../src/features/intern/components/leave-form-dialog.tsx), which has the same unlabeled-`Label` pattern (144, 175, 188, 215) and is mounted unopened on the home page (INT-HOME-B1). The helper copy says "your campus lead will review it" ([`intern-leave-client.tsx:412`](../../../src/app/%28dashboard%29/dashboard/intern/leave/intern-leave-client.tsx#L412)), but interns are managed by Intern Leads and Admins ([`roles.ts:121-124`](../../../src/lib/auth/roles.ts#L121)). | Keep one `LeaveFormDialog`, open it from this page's header action, and change the copy to "Your intern lead will review it." | File changed since; recheck when you fix it |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 13 | Low | **Leave dates can display one day early outside UTC+ time zones** (INT-LEAVE-B1). `new Date("2026-01-12")` parses as UTC midnight, and `toLocaleDateString` then shows "Jan 11, 2026" ([`intern-leave-client.tsx:283-300`](../../../src/app/%28dashboard%29/dashboard/intern/leave/intern-leave-client.tsx#L283)). Users in IST are unaffected. The timesheet page avoids this by appending `T00:00:00` ([`intern-timesheet-client.tsx:71-72`](../../../src/app/%28dashboard%29/dashboard/intern/timesheet/intern-timesheet-client.tsx#L71)). | "Jan 12, 2026". | Rechecked in today's code: still there |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Balance cards in 3 columns with hover lift (decorative, not interactive, 193). Form fields in 3 columns. History table fits. |
| Tablet 768×1024 | `sm:grid-cols-3` cards are narrow, and the descriptions wrap to 3 lines. Form in 2 columns, with End Date wrapping alone to the next row (420). |
| Mobile 390×844 | Tabs `px-6` ×2 fit. The 7-column history table scrolls horizontally with no visible scrollbar (INT-LEAVE-06, [DS-01](../shared/design-direction.md)). The form stacks and the submit button is not full-width (501-506). Cancel is `size="sm"` (32px, [DS-09](../shared/forms.md)). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Required marked by a red `*` only | 424, 459, 473, 489 | Low | Add "Required" legend or sr-only text; `aria-required` |
| Status chips: warning/success text on tints | 255-263 | Medium | See [DS-05](../shared/buttons-and-colour.md) |
| Reviewer note always red: colour implies an error | 313 | Low | Neutral colour + "Reviewer note:" label |
| Cancel spinner replaces the button text with no live text | 338-342 | Low | Keep the text "Withdrawing…" next to the spinner |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Apply for Leave | Type, start, end, reason | Same fields with a live day count |

**Drawn above:** Apply for Leave.

## Table, modal, sheet or page?

Paged **table** for history. Apply for leave is a **dialog**: four fields.

## Data and images kept

Nothing is removed. Days used for sick, casual and emergency leave; form with type, start, end and reason; history with type, dates, duration, reason, status, review note.

## Field check

14 of the 18 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Leave Management; Leave Balance; Reason / Notes.

## Components

- **Reuse as they are:** `StatCard`, `Table`, `Dialog`, `CustomDateTimePicker`, `Badge`

[Back to the index](../README.md)
