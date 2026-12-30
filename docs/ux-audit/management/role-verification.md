# Role verification

| | |
|---|---|
| **Route** | `/dashboard/management/role-verification`, `/dashboard/management/mentor-verification`, `/dashboard/management/manage-companies`, `/dashboard/management/organizations/verify` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 2 high, 18 medium, 10 low |

One place for four kinds of requests, with tabs you can link to. Actions need calmer wording.

**Keep:** Tabs in the address, so a colleague can be sent to the right queue.

**What makes this page its own:** A desk, not a grid: the queue on the left, one whole application on the right, and Approve moves you to the next.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Role verification, laptop](../assets/existing/code_management_role-verification.webp)

**Phone**

![Existing: Role verification, phone](../assets/existing/code_management_role-verification-phone.webp)

**Tab: Organizations (College, Company, Community, School)**

![Existing: Role verification, tab: organizations (college, company, community, school)](../assets/existing/code_management_role-verification.tab-college.webp)

**Tab: Company**

![Existing: Role verification, tab: company](../assets/existing/code_management_role-verification.tab-company.webp)

**Tab: Mentor, Deactivated**

![Existing: Role verification, tab: mentor, deactivated](../assets/existing/code_management_role-verification.tab-deactivated.webp)

**Tab: Enabler**

![Existing: Role verification, tab: enabler](../assets/existing/code_management_role-verification.tab-enabler.webp)

**Tab: Mentor, Roster**

![Existing: Role verification, tab: mentor, roster](../assets/existing/code_management_role-verification.tab-roster.webp)

**Dialog: Approve Mentor Application**

![Existing: Role verification, dialog: approve mentor application](../assets/existing/code_management_role-verification.modal-approve.webp)

**Dialog: Assign Mentors**

![Existing: Role verification, dialog: assign mentors](../assets/existing/code_management_role-verification.modal-assign-mentors.webp)

**Dialog: Deactivate Tidepool Health?**

![Existing: Role verification, dialog: deactivate tidepool health?](../assets/existing/code_management_role-verification.modal-deactivate.webp)

**Dialog: Reactivate Anjali Varma?**

![Existing: Role verification, dialog: reactivate anjali varma?](../assets/existing/code_management_role-verification.modal-reactivate.webp)

**Dialog: Reject Mentor Application**

![Existing: Role verification, dialog: reject mentor application](../assets/existing/code_management_role-verification.modal-reject.webp)

**Dialog: Revoke IG_MENTOR from Arjun Nambiar?**

![Existing: Role verification, dialog: revoke ig_mentor from arjun nambiar?](../assets/existing/code_management_role-verification.modal-revoke-tier.webp)

**Dialog: Mentor scopes**

![Existing: Role verification, dialog: mentor scopes](../assets/existing/code_management_role-verification.modal-scopes.webp)

**Dialog: Mentor application details**

![Existing: Role verification, dialog: mentor application details](../assets/existing/code_management_role-verification.modal-view.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Role verification](../assets/proposed/management_role-verification.light.webp)

### Dark theme

![Proposed, dark: Role verification](../assets/proposed/management_role-verification.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| All clear | No mentor requests waiting | Switch tabs to see the other queues. | Verification Portal |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | "Reject & Delete" removes the request in one action. | [`role-verification-actions.tsx:447`](../../../src/features/role-verification/components/role-verification-actions.tsx#L447) | Reject with a reason; Delete is separate, under More. |
| 2 | High | Failed lists look like "nothing to verify". | [`role-verification-table.tsx`](../../../src/features/role-verification/components/role-verification-table.tsx) | `QueryErrorState`. |
| 3 | Medium | Deciding means reading a wide row, then acting without the details. | [`role-verification-table.tsx`](../../../src/features/role-verification/components/role-verification-table.tsx) | Review sheet with Previous and Next. |
| 4 | Low | Three old addresses redirect here. | app/(dashboard)/dashboard/management/mentor-verification | Keep the redirects. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | Medium | **Company management can't be found under a "company" name** (MGT-COMP-01). No hub card, search entry or sidebar item is labelled "Companies". The only routes are "Role Verification" (Verification Portal / User Management) and its Company tab ([`management-sections.ts:89-108`](../../../src/lib/management-sections.ts#L89)). Yet the Company tab also handles lifecycle actions on verified companies: Deactivate / Reactivate ([`manage-companies-table.tsx:189-206`](../../../src/features/manage-companies/components/manage-companies-table.tsx#L189)). | Add a search alias in `VERIFICATION_ITEMS` (or the Organizations group): `{ title: "Companies", description: "Verify, deactivate or reactivate company accounts.", href: verificationTabHref("company") }`. Longer term, move the lifecycle of verified companies to an Organizations › Companies list and keep only pending requests in verification. | File changed since; recheck when you fix it |
| 6 | Medium | **Three stacked control levels before the company table** (MGT-COMP-03). Users pass queue tabs (underline), then a pending sponsorships card (shown when not empty), then status tabs (pills), then the search toolbar before reaching the table ([`role-verification-client.tsx:40-72`](../../../src/app/%28dashboard%29/dashboard/management/role-verification/role-verification-client.tsx#L40), [`manage-companies-table.tsx:362-397`](../../../src/features/manage-companies/components/manage-companies-table.tsx#L362)). | Replace the status pill tabs with a `Select` ("Status: Pending ▾") inside the toolbar row next to search, so only one tab row remains. Collapse the sponsorship block into a dismissible banner ("3 IG sponsorship requests · Review"). | The cited code is unchanged |
| 7 | Medium | **Entry points don't say "Mentor"; two "Role Verification" cards land on different tabs** (MGT-MVER-01). Mentor verification is now reachable only as the default tab of a page titled "Role Verification". The User Management hub's "Role Verification" card links to `?tab=enabler` ([`management-sections.ts:89-95`](../../../src/lib/management-sections.ts#L89)) while the Verification Portal's "Role Verification" card links to the bare page (default `mentor`, `:103-105`; [`tabs.ts:26`](../../../src/features/role-verification/lib/tabs.ts#L26)). Descriptions also differ ("Verify and assign roles to users." vs "Review mentor, enabler, organization and company requests."). | Rename the page "Verification requests" (or keep "Role verification" but show the pending count per tab in the tab labels: `Mentor (12) \| Enabler (3) \| Organization (5) \| Company (1)`); make both hub cards link to the same default and use the same description. | File changed since; recheck when you fix it |
| 8 | Medium | **Two levels of tabs (page tabs → five mentor sub-tabs)** (MGT-MVER-02). Under the page tablist (`role-verification-client.tsx:40-62`) the Mentor panel renders its own `Tabs`: Pending, All Applications, Change Requests, Roster, Deactivated (`mentor-verification-page.tsx:306-336`). Roster/Deactivated are mentor *management*, not verification. | Keep verification sub-tabs (Pending, Change requests, All) here; move Roster and Deactivated to a "Mentors" management page (or the User Management hub). Persist the sub-tab in `?tab=mentor&view=pending`. | The cited code is unchanged |
| 9 | Medium | **Shared search / rows-per-page silently ignored on Roster and Deactivated** (MGT-MVER-03). The `TableTop` search and rows control sits above all sub-tabs (`mentor-verification-page.tsx:279-298`) but only feeds the Pending/All/Change-request queries (`:253-272`). `MentorRosterTab` and `DeactivatedMentorsTab` keep their own page/filter state and never read the search ([`mentor-roster-tab.tsx:292-300`](../../../src/features/mentor/admin/components/mentor-roster-tab.tsx#L292), [`deactivated-mentors-tab.tsx:27`](../../../src/features/mentor/admin/components/deactivated-mentors-tab.tsx#L27)). | Move the toolbar inside each `TabsContent` (one per table), or pass `search` into the Roster/Deactivated hooks. | The cited code is unchanged |
| 10 | Medium | **Name changes three times between click and content** (MGT-ORG-VER-01). Hub card "Organization Verification" → page "Role Verification" → tab "College" ([`tabs.ts:22`](../../../src/features/role-verification/lib/tabs.ts#L22)) → content with a College/Company/Community type select (`verify-orgs-view.tsx:148-165`). The neighbouring tab "Company" verifies company *profiles*, a different thing. | Tab label "Organization requests"; keep the type select but default it from the URL (`?tab=org&type=College`); rename the other tab "Company profiles". | The cited code is unchanged |
| 11 | Medium | **Approve can only map to an existing organization — no "create new" path** (MGT-ORG-VER-02). Approval requires choosing a destination from the existing list (`verify-action-dialog.tsx:32-36`, `:154-172`). If the submitted college genuinely isn't in the list, the admin must leave, create it on Organizations List, and come back. The shared `Combobox` already supports `onCreateNew` ([`combobox.tsx:30`](../../../src/components/ui/combobox.tsx#L30)) but it isn't used. | Add "Create “{submitted title}” as a new organization" as the combobox's create option, opening the org form pre-filled with title/type, then approve into it. | The cited code is unchanged |
| 12 | Medium | **Reject sends no reason to the submitter** (MGT-ORG-VER-03). Reject mode shows the request summary and a "Reject" button only (`verify-action-dialog.tsx:37-41`, `:186-197`) — "Closes the request without linking the submitter to any organization." | Required reason with suggested templates ("Duplicate of an existing college — please select it from the list"). | The cited code is unchanged |
| 13 | Medium | **Destination picker label not associated** (MGT-ORG-VER-04). `<Label htmlFor="verify-org-id">Destination Organization *</Label>` (`verify-action-dialog.tsx:156-159`) points at no element: `Combobox` takes no `id` for its trigger ([`combobox.tsx:17-32`](../../../src/components/ui/combobox.tsx#L17) — `id` there is the option id). A redundant toast fires if somehow submitted empty (`:83-85`) while the button is already disabled (`:202`). | Add an `id`/`aria-labelledby` prop to `Combobox` and wire it; drop the toast. | The cited code is unchanged |
| 14 | Medium | **Top-level tablist is only partly accessible and hides overflow** (MGT-RVER-01). Buttons have `role="tab"` + `aria-selected` (`role-verification-client.tsx:46-51`) but no `id`/`aria-controls`, no roving `tabIndex`, no Arrow/Home/End handling; the single `role="tabpanel"` has no `aria-labelledby` (`:65`). The strip uses `overflow-x-auto … no-scrollbar` (`:43`, [DS-01](../shared/design-direction.md)). | Use shadcn `Tabs` (Radix handles roving focus + ARIA) styled as underline tabs, with `value` bound to `?tab=`; drop `no-scrollbar` or add edge fade. | The cited code is unchanged |
| 15 | Medium | **No pending counts on tabs; header not shared; no back link** (MGT-RVER-02). Tab labels are static "Mentor / Enabler / College / Company" (`tabs.ts:19-24`); header is an ad-hoc `h1` (`role-verification-client.tsx:30-37`); no "← Verification Portal" link. | `PageHeader` + breadcrumb "Management › Verification › Role verification"; labels `Mentor (12)`, `Enabler (3)`… from a lightweight counts endpoint or the existing list `count`s. | The cited code is unchanged |
| 16 | Medium | **Enabler "Reject" deletes the request with no reason; icons disagree** (MGT-RVER-03). Reject opens a `ConfirmDialog` "Reject & Delete" (`role-verification-actions.tsx:453-461`) that calls `deleteRole` — no reason field. Row uses `XCircle` (`:156-161`), the details dialog uses `Trash2` "Reject Request" (`:421-429`). | Use the same decision dialog as Mentor/Company (required "Reason the user will see" with `FormMessage`), label "Reject", icon `XCircle` everywhere. | The cited code is unchanged |
| 17 | Medium | **"Reject" stays enabled on already verified Enabler rows** (MGT-RVER-04). Approve is `disabled={item.verified}` but Reject is always enabled (`role-verification-actions.tsx:149-161`), and the details dialog offers "Reject Request" for verified items (`:421-429`). | For verified rows, replace Reject with "Revoke role" (destructive confirm naming the user and role), or hide verified rows from this queue entirely. | The cited code is unchanged |
| 18 | Medium | **"College" tab is really all organisation requests, next to an unrelated "Company" tab** (MGT-RVER-05). The "College" tab (`tabs.ts:22`) renders `VerifyOrgsView`, which has an org-type select College/Company/Community ([`verify-orgs-view.tsx:148-165`](../../../src/features/organizations/components/verify/verify-orgs-view.tsx#L148)). The adjacent "Company" tab is company *profile* verification. The Organization hub calls the same destination "Organization Verification" ([`management-sections.ts:257-263`](../../../src/lib/management-sections.ts#L257)). | Rename tabs to "Organization requests" and "Company profiles"; see MGT-ORG-VER-01. | File changed since; recheck when you fix it |
| 19 | Low | **Old URL still used by notification links (extra redirect hop)** (MGT-COMP-02). `notification-href.ts` still returns `/dashboard/management/manage-companies` ([`notification-href.ts:53`](../../../src/features/notification/lib/notification-href.ts#L53)). | Return `verificationTabHref("company")` from `notification-href.ts` and update its test. Keep the stub only for external bookmarks. | File changed since; recheck when you fix it |
| 20 | Low | **Queue tabs lack keyboard tab pattern and panel naming** (MGT-COMP-04). The `role="tab"` buttons have `aria-selected` but no `aria-controls` or `id`. There is no arrow-key handling, every tab stays in the Tab order, and the panel is an unnamed `role="tabpanel"` ([`role-verification-client.tsx:45-65`](../../../src/app/%28dashboard%29/dashboard/management/role-verification/role-verification-client.tsx#L45)). | Use shadcn `Tabs` with `value={activeTab}` and `onValueChange={selectTab}`. The URL-driven state still works, and Radix adds the roving tabindex and `aria-controls`. | The cited code is unchanged |
| 21 | Low | **Up to five icon actions per row; the details sheet can't approve or reject** (MGT-MVER-04). Rows show View, Approve, Reject, Scopes, Revoke tier as icon-only buttons (`:165-198`). The View sheet (`MentorApplicationSheet`) is read-only, whereas the Organization and Company tabs' sheets include Approve/Reject (`onApprove`/`onReject` props, see [Role verification](../management/role-verification.md)). | Add Approve/Reject buttons to the sheet footer (as on the Company/Org sheets); collapse Scopes + Revoke tier into a ⋯ `DropdownMenu`. | From the second audit |
| 22 | Low | **Empty state uses a success icon and the same text on every sub-tab** (MGT-MVER-05). Any empty list (including a search with no matches, and Change Requests) shows `<CheckCircle/> No applications found.` (`:139-146`) — not `StateDisplay` ([DS-11](../shared/states.md)). | `StateDisplay` with context: "No pending applications — you're all caught up" vs "No results for “anu”. Clear search". | From the second audit |
| 23 | Low | **"Assign mentors" competes with the review queue** (MGT-MVER-06). A solid primary "Assign mentors" button sits beside the search, above the review queue (`:300-303`); it is a different task (direct assignment) from reviewing applications. | `variant="outline"`, or move it to the Roster view proposed in MGT-MVER-02. | From the second audit |
| 24 | Low | **College-only columns shown for every org type** (MGT-ORG-VER-05). Columns include Department and Grad. Year (`verify-orgs-view.tsx:34-41`) regardless of the selected type; for Company/Community they'll be "—" (`:103-104`). The type select resets to College on every visit (`:52`). | Per-type columns (as Organizations List does with `getColumnOrder`); persist type in the URL. | The cited code is unchanged |
| 25 | Low | **Enabler approve: row asks for confirmation, details dialog doesn't; labels differ** (MGT-RVER-06). Row Approve → `ConfirmDialog` "Approve" (`:442-451`); details dialog "Verify Role" acts immediately (`:117-118` comment, `:430-437`) with a raw `bg-brand-blue text-white` style. | One label ("Approve"), default `Button` variant; the details view's button can skip confirmation (the user has just read the details), which is fine — but name it the same. | From the second audit |
| 26 | Low | **Enabler table shows contact columns but not the decision data; details use `h4` per field** (MGT-RVER-07). Columns are Full Name, MuID, Email, Mobile, Requested, Status (`role-verification-table.tsx:24-31`) — organisation/IG context only appears in the dialog. The details dialog renders every field label as an `h4` (≈ 15 headings, `role-verification-actions.tsx:179-330`). "MuID" vs "MUID" elsewhere. | Replace Mobile with "Organization" in the table; use a `<dl>` (`dt`/`dd`) grid in the dialog; standardise on "MUID". | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 27 | Medium | **Rejection note carries over to the next applicant** (MGT-MVER-B1). `MentorVerifyDialog` is always mounted (`mentor-verification-page.tsx:425-430`) and its `useForm` default is set once (`mentor-verify-dialog.tsx:77-80`); nothing calls `rejectForm.reset()` on open, mentor change or success. Applicant A's note is pre-filled for B and can be sent to the wrong person (the applicant sees this note, `:304-306`). - Fix: `useEffect(() => { if (open) rejectForm.reset({ verification_note: "" }) }, [open, mentor?.id])`. | Empty note field. | The cited code is unchanged |
| 28 | Medium | **Destination list capped at the first 1,000 organizations of the type** (MGT-ORG-VER-B1). Options come from `useOrgsList({ pageIndex: 1, perPage: 1000, search: "", sortBy: "title" })` (`verify-action-dialog.tsx:61-68`) and are filtered client-side by `Combobox`; anything beyond 1,000 cannot be selected. Kerala alone has several hundred colleges; total across states may exceed the cap. - Fix: server-side search via `Combobox`'s `onSearchChange` (`combobox.tsx:32`). | Search finds any organization. | The cited code is unchanged |
| 29 | Medium | **Enabler list API errors render as "No data to display"** (MGT-RVER-B1). Only `data`/`isLoading` are read (`role-verification-table.tsx:49-55`); `Table` shows its empty message ([DS-11](../shared/states.md)). | Error state. | The cited code is unchanged |
| 30 | Low | **Client-side role filter can desync rows from pagination** (MGT-RVER-B2). `keepRequestsForRole` drops non-Enabler rows after pagination (`role-verification-table.tsx:57`, [`role-rows.ts`](../../../src/features/role-verification/lib/role-rows.ts)), while "Showing x to y out of N" uses the unfiltered server count (`:131-141`). Pages can be short or empty. Only affects older backends (comment in `role-rows.ts`). | Page shows `perPage` enabler requests and a matching count. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Redirect only. The destination's company table has 7 columns, including the actions column (`w-36`). |
| Tablet 768×1024 | The queue tabs scroll horizontally (`overflow-x-auto no-scrollbar`, no affordance, [DS-01](../shared/design-direction.md)). |
| Mobile 390×844 | Two tab rows plus the toolbar push the table below the fold (MGT-COMP-03). |

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Toolbar + button on one row; 5 columns + up to 5 action icons fit. |
| Tablet 768×1024 | Sub-tab `TabsList` (5 triggers with icons + count badges) may overflow its container — shadcn `TabsList` does not scroll by default. Needs verification. |
| Mobile 390×844 | Toolbar stacks; sub-tabs very likely overflow/clip at 390 px; table horizontal scroll only ([DS-14](../shared/tables.md)); action icons `h-8 w-8` ([DS-09](../shared/forms.md)). |

Recommended: make the sub-tab list `overflow-x-auto` or replace with a `Select` under `md` (as Session Verification does).

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 6 columns + 3 icons fit. |
| Tablet 768×1024 | Table ≈ 900 px → horizontal scroll inside `overflow-x-auto` wrapper and `Table`'s own scroller (`:188`) ([DS-01](../shared/design-direction.md), [DS-14](../shared/tables.md)). |
| Mobile 390×844 | Type select full width, badge below; table scroll only; dialog `sm:max-w-[500px]` with footer `flex-col-reverse` — good. |

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Four tabs + panel fit; Enabler 6 columns + 3 icons fit. |
| Tablet 768×1024 | Tablist fits; Enabler table near overflow; Mentor/Company inner `TabsList` may overflow (see Mentor doc). |
| Mobile 390×844 | Top tabs scroll horizontally with no scrollbar ([DS-01](../shared/design-direction.md)); tables horizontal-scroll only ([DS-14](../shared/tables.md)); details dialog `max-h-[90vh]` with inner scroll — OK. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Row actions labelled with tooltips | [`row-action-button.tsx:50-68`](../../../src/components/dashboard/table/row-action-button.tsx#L50) | — | No change needed |
| Stale note pre-filled | `mentor-verify-dialog.tsx:77-80` | Medium | Reset on open |
| Sort buttons in `THead` are icon-only `Button`s with no label | [`Thead.tsx:44-51`](../../../src/components/dashboard/table/Thead.tsx#L44) | Medium | `aria-label="Sort by {label}"` |
| Positive: `RowActionButton` names, `FormLabel` + `FormMessage` on rejection note | `:165-198`; `mentor-verify-dialog.tsx:290-308` | — | Keep as reference pattern |
| Positive: type select has `aria-label` | `verify-orgs-view.tsx:152-155` | — | Keep |
| Sort icon buttons unlabeled | [`Thead.tsx:44-51`](../../../src/components/dashboard/table/Thead.tsx#L44) | Low | `aria-label` |
| Sort icon buttons unlabeled | [`Thead.tsx:44-51`](../../../src/components/dashboard/table/Thead.tsx#L44) | Medium | `aria-label` |
| `RowActionButton` success tone uses raw `emerald-600` | [`row-action-button.tsx:22-23`](../../../src/components/dashboard/table/row-action-button.tsx#L22) | Low | `text-success` token meeting AA ([DS-08](../shared/design-direction.md)) |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Company details | Sheet, 519 lines | Keep; it is the model for the other tabs |
| Verify organization | Dialog to match or create | Same sheet, with "Match to existing" first |
| Approve / Reject | Dialogs | Reason needed only for Reject |

**Drawn above:** Reject this request?; Organization request; Company request; Role Verification Details: Neha Raj; Assign Mentors; Mentor application: full record; Scopes: Arjun Mathew; Deactivate mentor?; Reactivate mentor?; Lagoon Fintech; Reject company; Reject this sponsorship?; Map an organization request.

## Table, modal, sheet or page?

**ReviewDesk** for the queue on a laptop; on a phone the request opens in a **sheet**. **Dialog** only for the rejection reason.

## Data and images kept

Nothing is removed. Mentor, enabler, organisation and company tabs; Full Name, MuID, Email, Mobile, Requested, Status, joined date, gender, DOB, location, role, expertise, reason, tier, previous rejection note; company: POC, Industry, size, legal, location, document; organisation: Type, Department, Grad. Year, Submitted By, record to map; mentor roster, deactivated, scopes; approve and reject.

## Field check

113 of the 120 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Location Information; Role Information; Why they want to mentor; Clear organisation; Not specified; Last Updated.

## Components

- **Reuse as they are:** `Tabs`, `Table`, `Badge`, `Sheet`, `ConfirmDialog`, `Textarea`, `QueryErrorState`
- **New shared component:** `ReviewDesk` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
