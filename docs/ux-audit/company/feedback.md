# Impact & feedback

| | |
|---|---|
| **Route** | `/dashboard/company/feedback` |
| **Score today** | 7/10 |
| **How it was checked** | browser: company, then compared with the second audit you supplied |
| **Findings** | 4 medium, 2 low |

Honest numbers with dashes instead of fake zeros. Minor polish.

**Keep:** "No ratings yet" and the public profile switch with its explanation.

**What makes this page its own:** Learners' own words lead the page; the numbers sit behind them as proof.

## Existing UI

**Page**

![Existing: Impact & feedback, page](../assets/existing/company_company_feedback.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Impact & feedback](../assets/proposed/company_feedback.light.webp)

### Dark theme

![Proposed, dark: Impact & feedback](../assets/proposed/company_feedback.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No feedback yet | Learners can rate you after a job, task, event or session. | Post a Job |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | Three tall cards take a full phone screen each. | Seen at 390px | Lighter cards. |
| 2 | Low | The public switch has no preview. | Seen | Keep "View public profile" beside it. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | Medium | **Two generic load errors and no word about verification** (CO-FB-01). Both `impact-report/` and `feedback/list/` return 400. The page shows "We couldn't load your impact report. [Try again]" and "We couldn't load feedback. [Try again]" (:230-232, :297-299). | Show the shared `VerificationBanner`. For verified companies with no data, explain what will appear here ("After learners apply to your jobs or finish your tasks, they can rate you"). | From the second audit |
| 4 | Medium | **The publish toggle is disabled without saying why** (CO-FB-02). `disabled` is true when `published === undefined`, which happens when the report fails (:266-270). The hint text still reads "Learners and partners will see a summary of these numbers on your company page." The "Only the company owner or a co-admin can change this" variant appears only for permission problems (:249-251). | Hide the toggle card when there is no report, or change the hint to "Available once your impact report is ready." | From the second audit |
| 5 | Medium | **"View public profile" for a company that isn't public yet** (CO-FB-03). The link renders whenever `slug` exists (:253-260), including for a pending company whose public page is probably unavailable. | Show the link only for verified companies, or label it "Preview public profile". | Needs checking |
| 6 | Low | **Inconsistent section framing, and the toggle is far from its label** (CO-FB-04). One section has its h2 above the card and the other has it inside. At 1440 px the switch is right-aligned about 1,000 px from its label (`sm:justify-between`, :240). | Use the same pattern for both sections (heading inside the card). Put the switch directly before the label, or cap the row width (`max-w-2xl`). | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Fine apart from the toggle distance (CO-FB-04). |
| Tablet 768×1024 | Fits. |
| Mobile 390×844 | The toggle drops below the "View public profile" link, so the label and control are visually separated. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| The switch is 36×20 px and "View public profile" is 141×20 px, both under 24 px tall. | results-company.json `small` | Medium | Make the whole row a `<label>` hit area, or use `min-h-11` on touch. |
| The automated check flagged the switch as unnamed. This is a **false positive**: the Radix `Switch` has `id="publish-impact"` with `Label htmlFor` and `aria-describedby` (:242, :263-265). | source | — | None needed. |
| The disabled state is communicated only by greying out (CO-FB-02). | :266-270 | Medium | Explain the state in the hint text. |

## Table, modal, sheet or page?

Quotes, then a paged **table** for all feedback, since ratings and dates are compared. No dialog.

## Data and images kept

Nothing is removed. Reach, Quality, Outcomes with breakdowns, public switch, feedback: Rating, Comment, For, From, Date.

## Field check

17 of the 17 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `StatCard`, `Switch`, `Table`, `StateDisplay`, `QueryErrorState`

[Back to the index](../README.md)
