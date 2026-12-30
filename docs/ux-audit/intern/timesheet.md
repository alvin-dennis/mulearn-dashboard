# Daily timesheet

| | |
|---|---|
| **Route** | `/dashboard/intern/timesheet` |
| **Score today** | 4/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 2 high, 5 medium, 4 low |

The most-used intern form talks like a fantasy game, which slows down a daily chore.

**Keep:** You can still log yesterday, and the page says so.

**What makes this page its own:** The week strip shows which days are in, missed or on leave, and one tap opens any of them.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Daily timesheet, laptop](../assets/existing/code_intern_timesheet.webp)

**Phone**

![Existing: Daily timesheet, phone](../assets/existing/code_intern_timesheet-phone.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Daily timesheet](../assets/proposed/intern_timesheet.light.webp)

### Dark theme

![Proposed, dark: Daily timesheet](../assets/proposed/intern_timesheet.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| On leave | You're on approved leave | Timesheets can't be submitted while you're on leave. | Leave |
| Both days sent | You've already submitted for today and yesterday | You can still edit them from Daily History. | Open today |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | "Detail your heroic deeds" and "Daily timesheet committed". | [`intern-timesheet-client.tsx:360`](../../../src/app/%28dashboard%29/dashboard/intern/timesheet/intern-timesheet-client.tsx#L360). Also in the second audit (INT-TS-02) | "What did you work on?" and "Timesheet sent". |
| 2 | Medium | Validation and server errors arrive as toasts. | [`intern-timesheet-client.tsx:267`](../../../src/app/%28dashboard%29/dashboard/intern/timesheet/intern-timesheet-client.tsx#L267) | Errors at the field. |
| 3 | Medium | Three optional boxes are always open. | [`intern-timesheet-client.tsx`](../../../src/app/%28dashboard%29/dashboard/intern/timesheet/intern-timesheet-client.tsx) | Keep all three, collapsed under "Add more". |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **Form labels are not associated with inputs; task rows rely on placeholders** (INT-TS-01). `<Label>` without `htmlFor` and inputs without `id` for Hours (412-426), Task Updates (431), Description (560-583), Blockers (588-597) and End of Day Note (600-609). In each task row, the task Select, status Select and Remark input have no label at all (461-553). The entry-date Select has none either (363-383). | Move to RHF + `Form`/`FormField`/`FormLabel`/`FormMessage`. For task rows use a `fieldset` with `legend="Task update {n}"` and `aria-label`s "Task", "Status", "Remark". Link the counter with `aria-describedby`. | Rechecked in today's code: still there |
| 5 | Medium | **Validation only on submit, via toast** (INT-TS-03). `validationError` is computed on every render (244-252) but only shown as `toast.error` on submit (265-267). The description counter turns red below 30 characters (566-571), but nothing explains why. The hours input's `min="0.25"` conflicts with the message "greater than 0" (247, 423). | Show inline messages under Hours ("Enter 0.25–24 hours") and Description ("12 more characters needed"). Keep the submit button enabled, but focus the first invalid field on submit. | From the second audit |
| 6 | Medium | **Calendar status is colour-only, the legend is incomplete, and empty days are fake buttons** (INT-TS-04). Day cells are `<button>`s whose accessible name is just the day number (761-773). Status is conveyed by green/red/blue fills (740-756) and a hover tooltip that prints raw internal status strings ("missing", "exempt", "disabled", 777). Current-month days without an entry are enabled buttons whose click does nothing (`openEntry(undefined)`, 214-216, 763). The legend lists Submitted / Missed / Today only (787-800), not weekend/exempt or before-onboarding. | Give each cell `aria-label="Mon 12 Jan, submitted, open entry"`. Set `disabled` when there is no entry. Add a small icon (check / ×) per state. Use human tooltip text ("Missed", "Weekend", "Before you joined"). Extend the legend to every state. Use a `role="grid"` with arrow-key navigation, or the shadcn `Calendar` with `modifiers`. | File changed since; recheck when you fix it |
| 7 | Medium | **Calendar column too narrow at tablet width** (INT-TS-05). `md:grid-cols-3` with the calendar at `md:col-span-1` (319, 638) gives the 7-column day grid roughly 200px at 768px with the sidebar open, so cells are ~22–24px with `text-xs` (696, 764). | Switch the split to `lg:grid-cols-3`. Below `lg`, place the calendar above the form as a collapsible "This month" card. | From the second audit |
| 8 | Low | **Pulsing "today" cell** (INT-TS-06). Today's cell has `animate-pulse` plus a ring ([`intern-timesheet-client.tsx:750`](../../../src/app/%28dashboard%29/dashboard/intern/timesheet/intern-timesheet-client.tsx#L750)), even after today's timesheet is submitted (the status branch order falls to `isToday`). | Use a static ring for today, with no pulse. | File changed since; recheck when you fix it |
| 9 | Low | **"All submitted" message misstates what was submitted** (INT-TS-07). Shown when **both** today and yesterday have entries, the alert says "You have already submitted your timesheet for today. You can still edit it from the calendar until the end of tomorrow." under the title "Daily timesheet committed" ([`intern-timesheet-client.tsx:322-342`](../../../src/app/%28dashboard%29/dashboard/intern/timesheet/intern-timesheet-client.tsx#L322)). | "Today and yesterday are logged. To make a change, click a green day in the calendar." Add a button that opens today's entry. | File changed since; recheck when you fix it |
| 10 | Low | **Decorative watermark and glow shadows; heavy first load** (INT-TS-08). A 128px `Zap` watermark that animates on hover (349-351). Raw `rgba(46,133,254,0.25)` and `rgba(76,175,80,0.1)` shadows (618, 744). The page fetches 366 timesheet entries before rendering and shows an 80vh spinner until both queries resolve (82-86, 300-306). | Remove the watermark and glows. Render the form as soon as the prefill arrives, and load the calendar month on demand (e.g. `entry_date__month`) with its own skeleton. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 11 | Low | **Calendar mixes browser-local dates with IST dates** (INT-TS-B1). `todayStr`/`yesterdayStr` are IST ([`intern-timesheet-client.tsx:91-92`](../../../src/app/%28dashboard%29/dashboard/intern/timesheet/intern-timesheet-client.tsx#L91)), but the visible month starts from `new Date()` in local time (117-120), and cells are built with local `new Date(year, month, d)` (156-159). The calendar can open on the wrong month, and the Next-month button check (676) can disagree with "today". | The calendar month and "today" match the IST date used for submission. | Rechecked in today's code: still there |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Form 2/3, calendar 1/3. Fine. The calendar cells are about 40px. |
| Tablet 768×1024 | The calendar column becomes ~200px wide (INT-TS-05). The task-row selects stack (`sm:flex-row` applies, but the column is narrow). |
| Mobile 390×844 | Single column. The long form (hours, task rows, 180px description, two 100px textareas) comes first and the calendar sits below it, ~1,000px down. Task rows stack task/status/remove vertically. The remove button is `size="icon"` (36px, [DS-09](../shared/forms.md)). Tooltips need hover, so mobile users cannot see day status except by colour. |

Recommended: on mobile show a one-line status strip above the form ("This month: 14 submitted · 2 missed") linking to the calendar.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Status info on hover tooltip only (unreachable by touch) | 715-781 | Medium | Visible state + accessible name |
| On-leave warning uses warning text on tint | 399-407 | Medium | See [DS-05](../shared/buttons-and-colour.md) |

## Modals and sheets

**Drawn above:** Timesheet, 28 Dec.

## Table, modal, sheet or page?

Page form with a **week strip**. No dialog to fill it in; a past day opens in a **sheet**.

## Data and images kept

Nothing is removed. Date (today or yesterday), Time Channelled in hours, Daily Achievement Log, Task Updates with status and remark, blockers, end of day note, Daily History by month with submitted, missed and leave, review note, edit reason.

## Field check

25 of the 48 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Previous month; Next month; Overdue; Category; Complexity; Task Description; Entry Date; Work Description; Edit Reason (Mandatory); Pending; Rejected; Last edit reason; Done looks like; Submission; Deadline; Reason for delay; Delay decision; Lead; Appraisal note; Late; Why it was changed; Appraised; Nothing submitted yet.

## Components

- **Reuse as they are:** `PageHeader`, `Form`, `Textarea`, `Tabs`, `Alert`, `Button`
- **New shared component:** `WeekStrip` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
