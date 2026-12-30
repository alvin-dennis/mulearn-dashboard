# Manage interest groups

| | |
|---|---|
| **Route** | `/dashboard/management/manage-interest-groups` |
| **Score today** | 4/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 3 high, 5 medium, 3 low |

Ten columns, and a 1,431-line form in a dialog. Requests already have their own tab.

**What makes this page its own:** Groups are managed on the same tiles learners pick from, and requests wait in their own tab.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Manage interest groups, laptop](../assets/existing/code_management_interest-groups.webp)

**Phone**

![Existing: Manage interest groups, phone](../assets/existing/code_management_interest-groups-phone.webp)

**Tab: IG Requests**

![Existing: Manage interest groups, tab: ig requests](../assets/existing/code_management_interest-groups.tab-ig-requests.webp)

**Dialog: Create Interest Group**

![Existing: Manage interest groups, dialog: create interest group](../assets/existing/code_management_interest-groups.modal-create-ig.webp)

**Dialog: Delete "Web Development"?**

![Existing: Manage interest groups, dialog: delete "web development"?](../assets/existing/code_management_interest-groups.modal-delete.webp)

**Dialog: Edit Interest Group**

![Existing: Manage interest groups, dialog: edit interest group](../assets/existing/code_management_interest-groups.modal-edit.webp)

**Dialog: Interest group details**

![Existing: Manage interest groups, dialog: interest group details](../assets/existing/code_management_interest-groups.modal-view-details.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Manage interest groups](../assets/proposed/management_interest-groups.light.webp)

### Dark theme

![Proposed, dark: Manage interest groups](../assets/proposed/management_interest-groups.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No requests | No new group requests | Companies can propose groups. | All groups |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | A 1,431-line form inside a dialog. | [`ig-form-dialog.tsx`](../../../src/features/manage-ig/components/ig-form-dialog.tsx) | Same fields on the edit page with four tabs. |
| 2 | High | No error state on either table. | [`manage-ig-table.tsx:52`](../../../src/features/manage-ig/components/manage-ig-table.tsx#L52) | `QueryErrorState`. |
| 3 | Medium | Status and Active are two columns for one idea. | [`manage-ig-table.tsx:64`](../../../src/features/manage-ig/components/manage-ig-table.tsx#L64) | Keep both values in one cell. |
| 4 | Low | The Requests tab doesn't show how many wait. | [`manage-interest-groups-client.tsx:12`](../../../src/app/%28dashboard%29/dashboard/management/manage-interest-groups/manage-interest-groups-client.tsx#L12) | Add the count. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | High | **IG request actions are icon-only buttons with no accessible name** (MGT-IG-01). Approve (✓), Reject (✗) and Cancel (⊘) are `Button`s containing only an icon. Their names live in a `TooltipContent`, with no `aria-label` ([`ig-request-table.tsx:198-238`](../../../src/features/manage-ig/components/ig-request-table.tsx#L198)). | Replace them with `RowActionButton icon={Check} label={`Approve ${row.ig_name}`} tone="success"` (and similar for Reject and Cancel). It sets both the tooltip and the `aria-label`. | The cited code is unchanged |
| 6 | Medium | **Tabs above the page title; the `h1` changes per tab** (MGT-IG-02). The `TabsList` is the first element on the page ([`manage-interest-groups-client.tsx:8-14`](../../../src/app/%28dashboard%29/dashboard/management/manage-interest-groups/manage-interest-groups-client.tsx#L8)). The `h1` is inside each `TabsContent` and switches between "Interest Groups" and "IG Requests" ([`manage-ig-table.tsx:207`](../../../src/features/manage-ig/components/manage-ig-table.tsx#L207), [`ig-request-table.tsx:267`](../../../src/features/manage-ig/components/ig-request-table.tsx#L267)). | Render one `PageHeader title="Interest groups"` above the tabs. Inside each tab, use an `h2` and the tab-specific actions. Show the pending count in the tab ("Requests (4)"). | The cited code is unchanged |
| 7 | Medium | **13-column table; Status and Active show the same thing** (MGT-IG-03). Sl.no + 10 columns + Actions ([`manage-ig-table.tsx:49-65`](../../../src/features/manage-ig/components/manage-ig-table.tsx#L49)). "Status" (chip) and "Active" (switch) both show active/inactive ([`manage-ig-table.tsx`](../../../src/features/manage-ig/components/manage-ig-table.tsx)). Four audit columns are always visible. | Merge Status and Active into one column. Show the switch for active/inactive groups and a chip for requested/rejected. Hide the created/updated columns below `xl` (`hidden xl:table-cell`), or move them to the detail panel. | The cited code is unchanged |
| 8 | Medium | **Reject and Cancel requests have no confirmation or reason** (MGT-IG-04). `onClick={() => handleUpdateStatus(id, "rejected")}` and `"cancelled"` run immediately ([`ig-request-table.tsx:219`](../../../src/features/manage-ig/components/ig-request-table.tsx#L219), [`ig-request-table.tsx`](../../../src/features/manage-ig/components/ig-request-table.tsx)). No reason is collected, and the icons sit 6 px apart from Approve. | Open a `ConfirmDialog` for Reject with an optional "Reason (sent to requester)" `Textarea`. Move Cancel into a `⋯` menu. | The cited code is unchanged |
| 9 | Low | **Active switch label lacks the IG name and toggles instantly** (MGT-IG-05). `aria-label={status === "active" ? "Deactivate" : "Activate"}` ([`manage-ig-table.tsx:121-126`](../../../src/features/manage-ig/components/manage-ig-table.tsx#L121)) doesn't say which IG. Deactivating an IG (which hides it from all members) happens on one tap. | `aria-label={`${ig.name} active`}` (the switch state conveys on/off). Confirm deactivation with "Members will no longer see {name}." | The cited code is unchanged |
| 10 | Low | **"Submit Request" on the admin review tab** (MGT-IG-06). The Requests tab's primary button is "Submit Request" ([`ig-request-table.tsx:272-274`](../../../src/features/manage-ig/components/ig-request-table.tsx#L272)), while the first tab offers "Create IG" ([`manage-ig-table.tsx:216-218`](../../../src/features/manage-ig/components/manage-ig-table.tsx#L216)). | Remove "Submit Request" from this admin page (requesters have their own flow), or demote it to `variant="outline"` with the label "Request on behalf of a user". | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 11 | Medium | **Searching or changing rows-per-page keeps the old page number** (MGT-IG-B1). `onSearchText={setSearch}` and `onPerPageNumber={setPerPage}` are passed directly ([`manage-ig-table.tsx:223-224`](../../../src/features/manage-ig/components/manage-ig-table.tsx#L223)). The hook doesn't reset `page` ([`use-manage-ig.ts:28-43`](../../../src/features/manage-ig/hooks/use-manage-ig.ts#L28)). The query asks for page 3 of the filtered set, which comes back empty, and the shared table hides the pagination when there are no rows ([`Table.tsx:303-309`](../../../src/components/dashboard/table/Table.tsx#L303)), so there is no way back except clearing the search. The Requests tab wires its toolbar the same way ([`ig-request-table.tsx:277-286`](../../../src/features/manage-ig/components/ig-request-table.tsx#L277)). | `onSearchText={(v) => { setPage(1); setSearch(v); }}`, and the same for `setPerPage`, in both tables (or inside the hook's setters). | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 13 columns overflow next to the sidebar, with the hidden scrollbar ([DS-01](../shared/design-direction.md)). |
| Tablet 768×1024 | The header stacks at `<sm`, inline above. The table scrolls ([DS-14](../shared/tables.md)). |
| Mobile 390×844 | `TabsList` is `w-full overflow-x-auto` (good). The table is essentially unusable. The request actions are `h-8` icon buttons, about 32 px ([DS-09](../shared/forms.md)). |

Recommended: below `md`, show one card per IG: name + category chip, "N members", the active switch, and a `⋯` menu.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Category chips low contrast | [`manage-ig-table.tsx:77-92`](../../../src/features/manage-ig/components/manage-ig-table.tsx#L77) | Medium | [DS-05](../shared/buttons-and-colour.md) |
| IG row actions have specific labels | [`manage-ig-table.tsx:251-269`](../../../src/features/manage-ig/components/manage-ig-table.tsx#L251) | — | No change needed |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Create / Edit group | Very long dialog | Page with Basics, Content, People, Projects |
| Approve / Reject request | Dialog | Sheet with the request details |
| Delete group | Says roles are deleted too | Keep; add the member count |

**Drawn above:** Edit UI UX; Delete Comics?; Edit UI UX: Content, People and Partners; UI UX: record; Comics.

## Table, modal, sheet or page?

**Table** with the group icon, paged. Create and edit in a **sheet** with tabs. Requests use a **sheet** to read, approve or reject.

## Data and images kept

Nothing is removed. Name, Code, Category, Icon, Status, Members, created and updated by and on; requests with requester and company; form: cover and icon images, name, code, category, status, description, prerequisites, careers, resources, office hours, leads, think tank, mentors, partners with logo, blogs, people to follow.

## Field check

51 of the 58 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Manage IGs; Review your interest group; Managed by admins; Close; Submit IG Request; Cover image (optional); Icon image (optional).

## Components

- **Reuse as they are:** `Tabs`, `Table`, `Badge`, `Switch`, `Sheet`, `ConfirmDialog`, `QueryErrorState`

[Back to the index](../README.md)
