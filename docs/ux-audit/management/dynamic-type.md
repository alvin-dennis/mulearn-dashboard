# Dynamic type

| | |
|---|---|
| **Route** | `/dashboard/management/dynamic-type` |
| **Score today** | 4/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 2 high, 7 medium, 2 low |

This page decides who can use admin tools, but nothing on it says so.

**What makes this page its own:** Tools come first: see who can open each one, then change it in place.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Dynamic type, laptop](../assets/existing/code_management_dynamic-type.webp)

**Phone**

![Existing: Dynamic type, phone](../assets/existing/code_management_dynamic-type-phone.webp)

**Tab: user mappings**

![Existing: Dynamic type, tab: user mappings](../assets/existing/code_management_dynamic-type.tab-user-mappings.webp)

**Dialog: Create Role Mapping**

![Existing: Dynamic type, dialog: create role mapping](../assets/existing/code_management_dynamic-type.modal-create-new-mapping.webp)

**Dialog: Delete Role Mapping**

![Existing: Dynamic type, dialog: delete role mapping](../assets/existing/code_management_dynamic-type.modal-delete.webp)

**Dialog: Edit Role Mapping**

![Existing: Dynamic type, dialog: edit role mapping](../assets/existing/code_management_dynamic-type.modal-edit.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Dynamic type](../assets/proposed/management_dynamic-type.light.webp)

### Dark theme

![Proposed, dark: Dynamic type](../assets/proposed/management_dynamic-type.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Only admins | No delegated users yet | Only admins can send push notifications now. | Give access |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | "Manage Dynamic Types" is a database name for access rights. | [`dynamic-type-page.tsx:49`](../../../src/features/dynamic-type/components/dynamic-type-page.tsx#L49) | "Tool access", with the old name in the description. |
| 2 | High | Delete asks about "this user" and "their type", with no name and no word about losing access. | [`dynamic-user-table.tsx:142`](../../../src/features/dynamic-type/components/dynamic-user-table.tsx#L142) | "Demo One loses access to Session Verification." |
| 3 | Medium | A person is typed as "MUID or Email". | [`dynamic-type-form-dialog.tsx`](../../../src/features/dynamic-type/components/dynamic-type-form-dialog.tsx) | `MuidSearchInput`. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **Incomplete tab semantics on desktop; unlabelled select on mobile** (MGT-DYN-01). The buttons have `role="tab"` and `aria-selected`, but their container is a `<nav>` with no `role="tablist"`. They have `aria-label` equal to their visible text, and the panel is an unlabelled `role="tabpanel"` with no `aria-controls` or `aria-labelledby` ([`dynamic-type-page.tsx:90-115`](../../../src/features/dynamic-type/components/dynamic-type-page.tsx#L90)). Arrow-key navigation isn't implemented. The mobile `SelectTrigger` has no label ([`dynamic-type-page.tsx:72-86`](../../../src/features/dynamic-type/components/dynamic-type-page.tsx#L72)). | Replace both with shadcn `<Tabs value={activeTab} onValueChange={setActiveTab}>`. It gives correct roles, `aria-controls` and arrow keys, and its `TabsList` can scroll on mobile, so the separate Select can go. | The cited code is unchanged |
| 5 | Medium | **Edit dialog doesn't show which mapping is being edited** (MGT-DYN-02). The table passes `initialType` to the dialog ([`dynamic-role-table.tsx:157-169`](../../../src/features/dynamic-type/components/dynamic-role-table.tsx#L157)), but `EditRoleForm` / `EditUserForm` ignore it and show only a "New Role" / "New User" field ([`dynamic-type-form-dialog.tsx:205-275`](../../../src/features/dynamic-type/components/dynamic-type-form-dialog.tsx#L205), [`dynamic-type-form-dialog.tsx`](../../../src/features/dynamic-type/components/dynamic-type-form-dialog.tsx)). The description is generic: "Change the role for this type mapping." ([`dynamic-type-form-dialog.tsx:431-433`](../../../src/features/dynamic-type/components/dynamic-type-form-dialog.tsx#L431)). | Show a read-only summary at the top of the edit form: "Type: **Campus** · Current role: **Campus Lead**". Set the description to "Change which role is mapped to Campus." | The cited code is unchanged |
| 6 | Medium | **Jargon and a hub description that contradicts the page** (MGT-DYN-03). The hub card says "Configure dynamic content types." ([`management-sections.ts:337`](../../../src/lib/management-sections.ts#L337)), but the page maps roles and users to permission types ([`dynamic-type-page.tsx:52-55`](../../../src/features/dynamic-type/components/dynamic-type-page.tsx#L52)). The page never says what a "type" controls. | Rename it to "Role & user types" with the description "Group roles and users into types used for dynamic permissions." Add an info callout under the header that lists which features read these types (for example Notifications capability access). | File changed since; recheck when you fix it |
| 7 | Medium | **Delete confirmation is generic and has no pending state** (MGT-DYN-04). The message reads "Are you sure you want to delete this role mapping?" without the role or type ([`dynamic-role-table.tsx:135-136`](../../../src/features/dynamic-type/components/dynamic-role-table.tsx#L135)). The shared `Modal`'s confirm button has no disabled or pending state ([`Modal.tsx:46-56`](../../../src/components/dashboard/table/Modal.tsx#L46)), and `deleteRole` is fire-and-forget ([`dynamic-role-table.tsx:100-102`](../../../src/features/dynamic-type/components/dynamic-role-table.tsx#L100)). | Use `ConfirmDialog` with `title={`Remove ${role} from ${type}?`}`, `isPending={mutation.isPending}`, and close it in `onSuccess`. | The cited code is unchanged |
| 8 | Medium | **User mapping uses free-text MUID/email instead of a user picker** (MGT-DYN-05). "User (MUID or Email)" and "New User (MUID or Email)" are plain `Input`s ([`dynamic-type-form-dialog.tsx:323-336`](../../../src/features/dynamic-type/components/dynamic-type-form-dialog.tsx#L323), [`dynamic-type-form-dialog.tsx`](../../../src/features/dynamic-type/components/dynamic-type-form-dialog.tsx)). Other admin forms use the shared `MuidSearchInput` lookup, for example the Karma Voucher add dialog ([`add-voucher-dialog.tsx:88-104`](../../../src/features/karma-voucher/components/add-voucher-dialog.tsx#L88)). | Replace both inputs with `MuidSearchInput` (shows name + MUID). Store the selected MUID in the form field. | The cited code is unchanged |
| 9 | Medium | **API errors look like an empty list** (MGT-DYN-06). `const { data: rows = [], isLoading } = useDynamicRoles()` ([`dynamic-role-table.tsx:36`](../../../src/features/dynamic-type/components/dynamic-role-table.tsx#L36)). The user table does the same. An error renders "No data to display". | Read `isError`/`refetch` and render `QueryErrorState`. | The cited code is unchanged |
| 10 | Low | **Create button's accessible name hides which mapping it creates** (MGT-DYN-07). The visible text is "Create Mapping", and `aria-label="Create new mapping"` overrides it ([`dynamic-type-page.tsx:57-65`](../../../src/features/dynamic-type/components/dynamic-type-page.tsx#L57)). The dialog creates a role or a user mapping depending on the active tab. | Use the label `{activeTab === "role" ? "Add role mapping" : "Add user mapping"}` and remove the redundant `aria-label`. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 11 | Low | **Deleting the last row on the last page leaves an empty table with no pagination** (MGT-DYN-B1). `page` isn't clamped when `totalPages` shrinks ([`dynamic-role-table.tsx:58-65`](../../../src/features/dynamic-type/components/dynamic-role-table.tsx#L58)). The page slice is empty, so the shared table shows "No data to display" and hides the pagination ([`Table.tsx:303-309`](../../../src/components/dashboard/table/Table.tsx#L303)). The only way back is to change search or rows per page. | `useEffect(() => { if (page > Math.max(totalPages, 1)) setPage(Math.max(totalPages, 1)); }, [page, totalPages]);` in both tables. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Role table: 4 columns. User table: 6 columns. Both fit. |
| Tablet 768×1024 | Desktop tab buttons show from `md`. Fine. |
| Mobile 390×844 | The header stacks and the Create button goes full width. A Select replaces the tabs, which is good. The user table (Sl.no, Type, Name, Email, MUID, Action) scrolls horizontally ([DS-01](../shared/design-direction.md), [DS-14](../shared/tables.md)). The dialog is `sm:max-w-[480px]` with a scrollable body, which is good. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Shared table sort/search controls unlabelled | [`Thead.tsx:44-52`](../../../src/components/dashboard/table/Thead.tsx#L44), [`SearchBar.tsx:76-86`](../../../src/components/dashboard/table/SearchBar.tsx#L76) | Medium | `aria-label`s |
| Forms use `FormLabel` + `FormMessage` | [`dynamic-type-form-dialog.tsx:132-189`](../../../src/features/dynamic-type/components/dynamic-type-form-dialog.tsx#L132) | — | No change needed |

## Modals and sheets

**Drawn above:** Create Role Mapping; Create User Mapping; Delete Role Mapping?.

## Table, modal, sheet or page?

Access **card**, then **tabs** with paged **tables**. Create and edit in a **dialog**: two fields. Delete uses `ConfirmDialog`.

## Data and images kept

Nothing is removed. Push Notifications access card with search, people and revoke; Role Mappings (type, role); User Mappings (type, name, email, muid); create, edit, delete.

## Field check

13 of the 13 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `Tabs`, `Table`, `Dialog`, `MuidSearchInput`, `Select`, `ConfirmDialog`

[Back to the index](../README.md)
