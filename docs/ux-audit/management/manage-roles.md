# Manage roles

| | |
|---|---|
| **Route** | `/dashboard/management/manage-roles` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 4 high, 4 medium, 2 low |

Assigning people to roles is the real task, and it sits in the last of eight columns.

**What makes this page its own:** Roles on the left, their people on the right: assigning someone never loses your place.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Manage roles, laptop](../assets/existing/code_management_manage-roles.webp)

**Phone**

![Existing: Manage roles, phone](../assets/existing/code_management_manage-roles-phone.webp)

**Dialog: Assign Role Campus Lead**

![Existing: Manage roles, dialog: assign role campus lead](../assets/existing/code_management_manage-roles.modal-assign-role.webp)

**Dialog: Create Role**

![Existing: Manage roles, dialog: create role](../assets/existing/code_management_manage-roles.modal-create-new-role.webp)

**Dialog: Delete Role**

![Existing: Manage roles, dialog: delete role](../assets/existing/code_management_manage-roles.modal-delete.webp)

**Dialog: Edit Role**

![Existing: Manage roles, dialog: edit role](../assets/existing/code_management_manage-roles.modal-edit.webp)

**Dialog: Bulk Import via Excel**

![Existing: Manage roles, dialog: bulk import via excel](../assets/existing/code_management_manage-roles.modal-open-bulk-import-dialog.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Manage roles](../assets/proposed/management_manage-roles.light.webp)

### Dark theme

![Proposed, dark: Manage roles](../assets/proposed/management_manage-roles.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty role | No one has this role yet | Add the first person. | Add person |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Failures look like "no roles". | [`roles-table.tsx`](../../../src/features/manage-roles/components/roles-table.tsx) | `QueryErrorState`. |
| 2 | High | Assigning uses an 817-line screen with two lists to move people between. | [`user-role-assignment.tsx:209`](../../../src/features/manage-roles/components/user-role-assignment.tsx#L209) | One people list with Add by search, and Remove on each row. |
| 3 | Medium | "Assign" as a column heading. | [`roles-table.tsx:72`](../../../src/features/manage-roles/components/roles-table.tsx#L72) | A "Members" button on the row. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **User search combobox can't be operated by keyboard** (MGT-ROLES-01). The results list opens on typing. The input's `onBlur` closes it after 150 ms ([`user-role-assignment.tsx:198-211`](../../../src/features/manage-roles/components/user-role-assignment.tsx#L198)). Results are `<button>`s that only `preventDefault` on `mousedown` ([`user-role-assignment.tsx`](../../../src/features/manage-roles/components/user-role-assignment.tsx)), so pressing Tab blurs the input and the list unmounts before focus arrives. There is no `role="combobox"`, `aria-expanded`, `aria-controls`, `role="listbox"` or arrow-key handling. | Replace it with the shadcn `Command` inside a `Popover` (combobox pattern), or reuse the project's `MuidSearchInput`. Support ↑/↓/Enter, `aria-activedescendant`, and keep the list open while focus is inside it. | The cited code is unchanged |
| 5 | High | **Removing a role (single or bulk) has no confirmation** (MGT-ROLES-02). "Remove Role" in the Single tab sits right next to "Assign Role" in a 50/50 row and fires immediately ([`user-role-assignment.tsx:186-192`](../../../src/features/manage-roles/components/user-role-assignment.tsx#L186), [`user-role-assignment.tsx`](../../../src/features/manage-roles/components/user-role-assignment.tsx)). "Remove from N users" in Bulk Remove also fires immediately ([`user-role-assignment.tsx`](../../../src/features/manage-roles/components/user-role-assignment.tsx), [`user-role-assignment.tsx`](../../../src/features/manage-roles/components/user-role-assignment.tsx)). | Separate Assign and Remove. The Single tab should show the selected user's current state ("Has this role ✓") with one contextual button. Wrap both removals in `ConfirmDialog`: "Remove **{role}** from **{n} users**?" with `isPending`. | The cited code is unchanged |
| 6 | Medium | **Row actions split across two columns** (MGT-ROLES-03). "Assign" is a data column built on the `id` field ([`roles-table.tsx:70-86`](../../../src/features/manage-roles/components/roles-table.tsx#L70)). Edit/Delete render in the separate shared Action column ([`roles-table.tsx:235-237`](../../../src/features/manage-roles/components/roles-table.tsx#L235), [`Table.tsx:203-282`](../../../src/components/dashboard/table/Table.tsx#L203)). Below `sm` the Assign button loses its text and shows only a `size-3` icon ([`roles-table.tsx:82-83`](../../../src/features/manage-roles/components/roles-table.tsx#L82)). | Put the actions in one column: an outline "Members" button (opens the assignment dialog, shows the count) plus a `⋯` menu with Edit / Delete. Make the "Members" count cell itself a link to the dialog. | The cited code is unchanged |
| 7 | Medium | **Deleting a role gives no name or member impact** (MGT-ROLES-04). "Are you sure you want to delete this role? This cannot be undone." ([`roles-table.tsx:238-239`](../../../src/features/manage-roles/components/roles-table.tsx#L238)). The shared `Modal` has no pending state ([`Modal.tsx:46-56`](../../../src/components/dashboard/table/Modal.tsx#L46)). | `ConfirmDialog title={`Delete "${role.title}"?`} description={`${role.members} members will lose this role.`}`. Require typing the role name when members > 0. | The cited code is unchanged |
| 8 | Medium | **No `h1`, generic eyebrow, no way back** (MGT-ROLES-05). The eyebrow says "Management", and the title "Manage Roles" is a `CardTitle` `div` ([`roles-table.tsx:181-187`](../../../src/features/manage-roles/components/roles-table.tsx#L181)). The hub card promises "Create and configure user role permissions." ([`management-sections.ts:75`](../../../src/lib/management-sections.ts#L75)), but the page has no permission editor. | `PageHeader title="Roles" description="Create roles and manage who holds them."` plus a breadcrumb. Change the hub description to match. | File changed since; recheck when you fix it |
| 9 | Low | **Assignment dialog nests scroll areas; Bulk Add silently hidden for mentor roles** (MGT-ROLES-06). The dialog is `h-[85vh]` with an `overflow-y-auto` body ([`user-role-assignment.tsx:768`](../../../src/features/manage-roles/components/user-role-assignment.tsx#L768), [`user-role-assignment.tsx`](../../../src/features/manage-roles/components/user-role-assignment.tsx)). The bulk list inside is another `max-h-[42rem] overflow-y-auto` ([`user-role-assignment.tsx`](../../../src/features/manage-roles/components/user-role-assignment.tsx)), and both scrollbars are hidden ([DS-01](../shared/design-direction.md)). For any role whose title contains "mentor", the Bulk Add tab simply disappears ([`user-role-assignment.tsx`](../../../src/features/manage-roles/components/user-role-assignment.tsx), [`user-role-assignment.tsx`](../../../src/features/manage-roles/components/user-role-assignment.tsx)), with no explanation. | Let only the list scroll (remove the outer `overflow-y-auto`, or remove the inner `max-h`). Show a disabled Bulk Add tab with a tooltip: "Mentors must be verified individually". | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 10 | Low | **Failed delete / bulk-remove leave unhandled rejections; double submission possible** (MGT-ROLES-B1). `handleDeleteRow` awaits `mutateAsync` ([`roles-table.tsx:145-148`](../../../src/features/manage-roles/components/roles-table.tsx#L145)) inside `Modal`'s un-guarded `await click(id)` ([`Modal.tsx:49-52`](../../../src/components/dashboard/table/Modal.tsx#L49)), so a rejection is unhandled and the modal stays open with its button enabled. `BulkRemoveTab.handleRemove` awaits `mutateAsync` with no `try` ([`user-role-assignment.tsx:677-681`](../../../src/features/manage-roles/components/user-role-assignment.tsx#L677)). | Use `mutate` with `onSuccess`, or wrap in `try/catch`. Disable the confirm button with `isPending`. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | All 8 columns + actions from `xl`. Fine. |
| Tablet 768×1024 | The audit columns are hidden below `lg`/`xl` (good). Title, Description, Members, Assign and Actions remain. |
| Mobile 390×844 | Title (`min-w-[150px]`) + Description (`min-w-[200px]`) + Members + Assign + Actions is about 650 px, so it scrolls sideways. Assign becomes a 12 px icon. The assignment dialog is full width at `h-[85vh]`, and the Single tab's two half-width buttons fit. |

Recommended: below `md`, show one row per role: title + member count on line 1, description muted on line 2, and a "Members" button plus a `⋯` menu.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Assign button `aria-label="Assign role"` not row-specific | [`roles-table.tsx:80`](../../../src/features/manage-roles/components/roles-table.tsx#L80) | Low | `Assign users to ${title}` |
| Search input in dialog has only a placeholder | [`user-role-assignment.tsx:209`](../../../src/features/manage-roles/components/user-role-assignment.tsx#L209) | Medium | `aria-label="Search users"` |
| Bulk rows use `<label>` + `Checkbox` correctly | [`user-role-assignment.tsx:737-757`](../../../src/features/manage-roles/components/user-role-assignment.tsx#L737) | — | No change needed |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Create / Edit role | Title and description | Keep the dialog |
| Assign users | Two lists | Sheet: search to add, list to remove |
| Bulk import | File | Keep; show rows that failed and why |

**Drawn above:** Bulk Import via Excel; Additional details; Create new role; Assign to one person.

## Table, modal, sheet or page?

A **list beside details**: roles left, paged members right. Bulk import is a **dialog**.

## Data and images kept

Nothing is removed. Title, Description, Members, Updated On, Updated By, Created By, Created On, Assign; bulk add and remove; bulk import; extra assignment (mentor tier, interest groups, campus); member lists.

## Field check

30 of the 37 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Open bulk import dialog; Assign selected users; Remove selected users; Additional Details Required; Step 1: Download Template; Step 2: Upload Completed File; Success.

## Components

- **Reuse as they are:** `Table`, `Sheet`, `MuidSearchInput`, `Dialog`, `FileUpload`, `ConfirmDialog`
- **New shared component:** `ReviewDesk` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
