# Monthly review

| | |
|---|---|
| **Route** | `/dashboard/intern/monthly-review` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 4 medium, 5 low |

A clear submission window and status. Good base.

**Keep:** The window state ("Window open", "Submission window closed") and the reviewer's note.

**What makes this page its own:** You review your month beside the work you actually did, so you never write from memory.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Monthly review, laptop](../assets/existing/code_intern_monthly-review.webp)

**Phone**

![Existing: Monthly review, phone](../assets/existing/code_intern_monthly-review-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Monthly review](../assets/proposed/intern_monthly-review.light.webp)

### Dark theme

![Proposed, dark: Monthly review](../assets/proposed/intern_monthly-review.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Closed | Submission window closed | It opens on the last 2 days of each month and closes on the 2nd. | Quest Log |
| Rejected | Your review was sent back | Your reviewer's note is at the top. Edit and send again. | Edit review |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | "Please refresh the page and try again." | [`monthly-review-form.tsx:250`](../../../src/features/intern/components/monthly-review-form.tsx#L250). Also in the second audit (INT-MR-05) | A Try again button. Use `InlineErrorFallback` with `onRetry={refetch}` and the API error message (`getApiResponseError`). |
| 2 | Medium | The rating hides its five choices in a select with "How was your month?". | [`monthly-review-form.tsx:462`](../../../src/features/intern/components/monthly-review-form.tsx#L462) | Show all five choices with `OptionCard`, same words. |
| 3 | Low | "Not submitted" and "Pending" share one colour. | [`monthly-review-client.tsx:13`](../../../src/app/%28dashboard%29/dashboard/intern/monthly-review/monthly-review-client.tsx#L13) | Neutral for not submitted. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **Month, window and status repeated three times; "Monthly Review" names three different things** (INT-MR-01). The header description shows month + window dates ([`monthly-review-client.tsx:31-44`](../../../src/app/%28dashboard%29/dashboard/intern/monthly-review/monthly-review-client.tsx#L31)). The status tile shows month + status + window (46-76). The form card description shows month + "open until" again ([`monthly-review-form.tsx:383-386`](../../../src/features/intern/components/monthly-review-form.tsx#L383)). "Monthly Review" is the `h1`, the card title (381) and a field label (519). | Keep one status strip under the `h1`: "January 2026 review · Window open until 2 Feb (IST) · Status: Not submitted". Remove the card title and description. Rename the field "Summary of the month". | The cited code is unchanged |
| 5 | Medium | **The completion rule is hidden** (INT-MR-02). Every field is optional in the schema, but `superRefine` requires at least one of summary / learnings / challenges / plan ([`intern-form-schema.ts:23-60`](../../../src/features/intern/schemas/intern-form-schema.ts#L23)). The only hint is a `FormDescription` under the fifth field (530-533). "Optional" appears only inside the placeholders of Blockers and Suggestions (543, 549), and disappears once the user types. Rating has no optional/required marker. | Add a one-line intro above the fields: "Fill in at least one of Learnings, Challenges, Next month's plan or Summary. Everything else is optional." Add "(optional)" to the visible labels of Rating, Blockers and Suggestions. | The cited code is unchanged |
| 6 | Low | **Summary field placed after the detail fields** (INT-MR-03). Order is Rating → Learnings/Challenges → Next month → **Monthly Review (summary)** → Blockers/Suggestions ([`monthly-review-form.tsx:448-552`](../../../src/features/intern/components/monthly-review-form.tsx#L448)). | Order: Rating → Learnings → Challenges → Blockers → Next month's plan → Summary (optional) → Suggestions. | The cited code is unchanged |
| 7 | Low | **Hard length limits without counters** (INT-MR-04). Textareas set `maxLength` of 2000/5000 ([`monthly-review-form.tsx:348,`](../../../src/features/intern/components/monthly-review-form.tsx#L348)) but show no counter. The Timesheet page shows `n/2000` ([`intern-timesheet-client.tsx:565-574`](../../../src/app/%28dashboard%29/dashboard/intern/timesheet/intern-timesheet-client.tsx#L565)). | Show `{value.length}/{max}` in the `FormDescription` once a field passes 80% of its limit. | File changed since; recheck when you fix it |
| 8 | Low | **Decorative watermarks, glow shadows and the wrong icon** (INT-MR-06). A 256px `Target` watermark that animates on hover ([`monthly-review-form.tsx:376-378`](../../../src/features/intern/components/monthly-review-form.tsx#L376)), a `Zap` watermark in the identity strip (396-398), `shadow-2xl` + `backdrop-blur-xl` cards, and a raw `rgba(46,133,254,0.25)` button shadow (557). The status tile uses a `Trophy` icon for a review status ([`monthly-review-client.tsx:51-53`](../../../src/app/%28dashboard%29/dashboard/intern/monthly-review/monthly-review-client.tsx#L51)). | Remove the watermarks and the glow. Use `CalendarCheck` for the status. Use the standard `Card` shadow. | The cited code is unchanged |
| 9 | Low | **Bold body text everywhere** (INT-MR-07). `font-bold` on textarea content (350, 527), select values (461), card descriptions (267), empty-state copy (291, 423) and alert descriptions (315, 367) in [`monthly-review-form.tsx`](../../../src/features/intern/components/monthly-review-form.tsx). | Use `font-normal` for user input and descriptions, and keep `font-semibold` for labels and titles. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | The form is centred at `max-w-4xl` while the header spans full width, so the status tile sits far right of the form column. |
| Tablet 768×1024 | 2-column textarea pairs (`md:grid-cols-2`, 491, 539) give ~330px-wide textareas. Acceptable. |
| Mobile 390×844 | Identity strip `grid-cols-2` with truncated values (395, 409). Long names are cut with no tooltip. The status tile stacks under the title (`sm:flex-row` in InternPageHeader). Full-width submit. Good. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Status shown by colour (warning/success text) on card | monthly-review-client.tsx:13-16, 60-66 | Medium | Text label exists; fix contrast per [DS-05](../shared/buttons-and-colour.md) |
| Rejected/approved alerts not announced after submit | 361-373, 304-323 | Low | `role="status"` on the state change, or move focus to the alert |
| Decorative icons lack `aria-hidden` (Trophy, Target, Zap) | Client 52; form 377, 397 | Low | Add `aria-hidden="true"` |

## Table, modal, sheet or page?

Page form with this month's tasks as a **table** for reference.

## Data and images kept

Nothing is removed. Window dates, status, leave days, tasks with category, complexity, deadline, status and link, self rating 1 to 5, monthly review, learnings, challenges faced, next month plan, blockers, suggestions, review note.

## Field check

16 of the 19 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Status; Monthly Rating (1-5); Rating.

## Components

- **Reuse as they are:** `Alert`, `Table`, `Select`, `Textarea`, `Badge`, `StarRatingInput`

[Back to the index](../README.md)
