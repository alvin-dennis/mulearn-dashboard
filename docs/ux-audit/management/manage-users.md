# Manage users

| | |
|---|---|
| **Route** | `/dashboard/management/manage-users` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 critical, 2 high, 4 medium, 1 low |

Eight separate columns and a delete that does not say who.

**What makes this page its own:** 74,377 people, found by the three things an admin actually has: a name, a muid or an email.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Manage users, laptop](../assets/existing/code_management_manage-users.webp)

**Phone**

![Existing: Manage users, phone](../assets/existing/code_management_manage-users-phone.webp)

**Dialog: Delete**

![Existing: Manage users, dialog: delete](../assets/existing/code_management_manage-users.modal-delete.webp)

**Dialog: Edit User**

![Existing: Manage users, dialog: edit user](../assets/existing/code_management_manage-users.modal-edit.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Manage users](../assets/proposed/management_manage-users.light.webp)

### Dark theme

![Proposed, dark: Manage users](../assets/proposed/management_manage-users.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No match | No one matches | Check the spelling or search by muid. | Clear search |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Critical | "Are you sure you want to delete this user?" does not name the person. | [`manage-user-page.tsx:142`](../../../src/features/manage-users/components/manage-user-page.tsx#L142). Also in the second audit (MGT-USERS-01) | "Delete Asha K (asha-k@mulearn)?" `ConfirmDialog title={`Delete ${full_name}'s account?`} description={`${muid} · ${karma} karma. This permanently removes the account and cannot be undone.`}`. Require typing the MUID to enable "Delete account", and add `isPending`. |
| 2 | High | A failed load shows an empty user table. | [`manage-user-page.tsx`](../../../src/features/manage-users/components/manage-user-page.tsx) | `QueryErrorState`. |
| 3 | Medium | The edit form's title is `text-4xl` to `text-5xl`. | [`user-form.tsx:359`](../../../src/features/manage-users/components/user-form.tsx#L359). Also in the second audit (MGT-USERS-03) | Normal sheet title with the user's name. Use the standard `DialogHeader` (visible): `DialogTitle` "Edit {full_name}" with `DialogDescription` "{muid}". Remove the icon. Footer: "Cancel" and "Save changes" at the default button size. |
| 4 | Medium | Form errors appear as toasts. | [`user-form.tsx:290`](../../../src/features/manage-users/components/user-form.tsx#L290). Also in the second audit (MGT-USERS-06) | At the field. On invalid submit, call `form.setFocus(firstErrorField)` and scroll it into view. Show the IG limit as helper text under the field ("3 of 3 selected"). |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | High | **Multi-select chips: unlabelled remove buttons nested in a nameless combobox** (MGT-USERS-02). The trigger is a `div role="combobox" tabIndex={0}` with no `aria-label` or `aria-labelledby` ([`multi-select-dropdown.tsx:73-90`](../../../src/features/manage-users/components/multi-select-dropdown.tsx#L73)). Each chip's ✕ `<button>` and the clear-all ✕ have no accessible name, and they are nested inside the combobox ([`multi-select-dropdown.tsx`](../../../src/features/manage-users/components/multi-select-dropdown.tsx)). | `aria-labelledby` pointing to the field label. `aria-label={`Remove ${option.label}`}` on each chip button and `aria-label="Clear all"` on the clear button. Move the chips outside the trigger element, or use shadcn `Command` + `Badge` chips. | The cited code is unchanged |
| 6 | Medium | **Card copy promises "Add" but there is no add action; no `h1`** (MGT-USERS-04). The hub card and metadata say "Add, edit, and delete user accounts." ([`management-sections.ts:67`](../../../src/lib/management-sections.ts#L67), [`page.tsx:8`](../../../src/app/%28dashboard%29/dashboard/management/manage-users/page.tsx#L8)). The page has no create button. The title is a `CardTitle` `div` ([`manage-user-page.tsx:101-103`](../../../src/features/manage-users/components/manage-user-page.tsx#L101)). | Change the copy to "Find, edit and delete user accounts." Use `PageHeader title="Users"`. | File changed since; recheck when you fix it |
| 7 | Medium | **PII-heavy 8-column table with no mobile pattern** (MGT-USERS-05). Full Name, Karma, MUID, Email, Mobile, Discord ID, Level and Created On are all always visible ([`manage-user-page.tsx:127-136`](../../../src/features/manage-users/components/manage-user-page.tsx#L127)), plus Sl.no and Actions. The column list is also duplicated ([`manage-user-page.tsx`](../../../src/features/manage-users/components/manage-user-page.tsx)). | Show Name (with MUID under it), Email, Level and Karma. Hide Mobile, Discord ID and Created below `xl`, or reveal them in the edit dialog only. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 8 | Low | **"Done" (save) button stays enabled while saving** (MGT-USERS-B1). The footer submit button has no `disabled` prop ([`manage-user-page.tsx:200-207`](../../../src/features/manage-users/components/manage-user-page.tsx#L200)). The pending state (`updateUserMutation.isPending`, [`user-form.tsx:146-153`](../../../src/features/manage-users/components/user-form.tsx#L146)) lives inside `UserForm` and isn't passed up, so a second click submits again. | Lift `isPending` through an `onPendingChange` prop, or move the footer inside `UserForm`, and disable it while saving. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 10 columns fit only just. |
| Tablet 768×1024 | Horizontal scroll with the hidden scrollbar ([DS-01](../shared/design-direction.md)). |
| Mobile 390×844 | The table is unusable. The edit dialog fills the screen (`max-w-[calc(100%-2rem)]`, base `max-h`), the form header uses about 150 px, and the footer buttons are `h-12 text-2xl`. The form sections switch to 2 columns from `sm` ([`basic-info-section.tsx:253`](../../../src/features/manage-users/components/basic-info-section.tsx#L253)), which is good. |

Recommended: a card list below `md` (name + MUID, email muted, level chip, `⋯`), and a compact dialog header.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Edit/Delete icons labelled only "Edit"/"Delete" | [`Table.tsx:238-276`](../../../src/components/dashboard/table/Table.tsx#L238) | Medium | `Edit ${full_name}` |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Edit User | Very large headings, all sections in one scroll | Sheet with Basic, Organization, Interest groups, Roles |

**Drawn above:** Edit Anjali Varma; Delete Anjali Varma?; Edit Anjali Varma: every tab.

## Table, modal, sheet or page?

Paged **table** with related data stacked. Edit is a **wide sheet** with tabs. Delete uses `ConfirmDialog`.

## Data and images kept

Nothing is removed. Full Name, Total Karma, Mu ID, Email, Mobile, Discord ID, Level, Created On; search, CSV; edit form with basic info, organisation (country, state, district, college, department, graduation year), communities, interest groups, roles.

## Field check

33 of the 35 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Enter the details of the user; None.

## Components

- **Reuse as they are:** `Table`, `SearchBar`, `Tabs`, `Sheet`, `Form`, `ConfirmDialog`, `QueryErrorState`

[Back to the index](../README.md)
