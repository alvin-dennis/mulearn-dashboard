# Departments

| | |
|---|---|
| **Route** | `/dashboard/management/organizations/departments` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 4 medium, 4 low |

One column, one job. Fine as a table.

**What makes this page its own:** A long word list, so it is paged and searchable, with near-duplicates easy to spot.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Departments, laptop](../assets/existing/code_management_organizations-departments.webp)

**Phone**

![Existing: Departments, phone](../assets/existing/code_management_organizations-departments-phone.webp)

**Dialog: Create a new department**

![Existing: Departments, dialog: create a new department](../assets/existing/code_management_organizations-departments.modal-create.webp)

**Dialog: Delete Department**

![Existing: Departments, dialog: delete department](../assets/existing/code_management_organizations-departments.modal-delete.webp)

**Dialog: Edit department**

![Existing: Departments, dialog: edit department](../assets/existing/code_management_organizations-departments.modal-edit.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Departments](../assets/proposed/management_organizations-departments.light.webp)

### Dark theme

![Proposed, dark: Departments](../assets/proposed/management_organizations-departments.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | No error state. | [`departments-view.tsx`](../../../src/features/organizations/components/departments/departments-view.tsx) | `QueryErrorState`. |
| 2 | Low | Delete does not name the department in the button. | [`departments-view.tsx:284`](../../../src/features/organizations/components/departments/departments-view.tsx#L284) | "Delete Computer Science". |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | High | **Edit and Delete row buttons have no accessible name at all** (MGT-ORG-DEPT-01). Each row renders two icon-only buttons (`Pencil`, `Trash2`) with neither `aria-label` nor `title` (`departments-view.tsx:150-176`). | `RowActionButton icon={Pencil} label={\`Rename ${title}\`}` and `RowActionButton icon={Trash2} tone="destructive" label={\`Delete ${title}\`}`. | The cited code is unchanged |
| 4 | Medium | **Filled red delete square on every row** (MGT-ORG-DEPT-02). Delete is `variant="destructive" size="sm" className="h-8 w-8 p-0"` (`:164-174`) — a solid red block per row; the destructive variant's text token is undefined ([DS-06](../shared/buttons-and-colour.md)). | Ghost icon button with `text-destructive` (as `RowActionButton` tone `destructive`). | From the second audit |
| 5 | Medium | **No `h1`, no back link, generic "Create" label** (MGT-ORG-DEPT-03). Title via `CardTitle` (`div`) (`:182-187`); primary button just "Create" (`:189-198`); dialog button "Submit" (`:277`); no route back to Organization Hub. | `PageHeader title="Departments" description="Academic department names students pick at registration." action={<Button>Add department</Button>}`; dialog action "Add department" / "Save"; breadcrumb. | From the second audit |
| 6 | Medium | **Whole table replaced by a loader on every search, sort or page change** (MGT-ORG-DEPT-04). `isLoading={isLoading \|\| isFetching}` (`:227`) makes `Table` swap the table for a centred `Loader` during every refetch ([`Table.tsx:139-145`](../../../src/components/dashboard/table/Table.tsx#L139)). | Pass only `isLoading`; use `placeholderData: keepPreviousData` and a subtle top progress bar or dimmed rows while `isFetching`. | The cited code is unchanged |
| 7 | Low | **Delete confirmation doesn't name the department; validation via toast** (MGT-ORG-DEPT-05). "Are you sure you want to delete this department? This may affect users linked to this department." (`:284-285`) without the name or user count; an empty name shows `toast.error("Department name is required")` (`:80-83`) instead of an inline message ([DS-15](../shared/forms.md)). | `ConfirmDialog` with "Delete “{title}”?"; inline `FormMessage` under the name field; disable Save until non-empty. | From the second audit |
| 8 | Low | **Full-width single-column table; description promises a link to organizations that isn't shown** (MGT-ORG-DEPT-06). `COLUMNS` has only `title` (`:21`), so on desktop a 1,200 px table shows a number, a name and two buttons far apart; the description says "linked to organizations" (`:185-187`, metadata `page.tsx:7`) but no organization/user count is shown. | Constrain the table to `max-w-3xl`, or add "Users" count column if the API offers it; fix the description. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 9 | Low | **CSV export silently truncated at 1,000 departments** (MGT-ORG-DEPT-B1). Export refetches `{ page: 1, perPage: 1000 }` (`departments-view.tsx:39-42`) and writes whatever comes back (`:121-148`) without checking `pagination.count`. | All matching departments exported, or a warning. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Very wide sparse table (MGT-ORG-DEPT-06). |
| Tablet 768×1024 | Fine. |
| Mobile 390×844 | "Create" full width; one data column fits; action squares are 32 px ([DS-09](../shared/forms.md)). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Sort button unlabeled | [`Thead.tsx:44-51`](../../../src/components/dashboard/table/Thead.tsx#L44) | Low | `aria-label` |

## Modals and sheets

**Drawn above:** Add department; Delete Chemistry?.

## Table, modal, sheet or page?

Paged two-column **list**. Add and edit in a **dialog**: one field.

## Data and images kept

Nothing is removed. Name; add, edit, delete.

## Field check

4 of the 5 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** This action is.

## Components

- **Reuse as they are:** `Table`, `SearchBar`, `Dialog`, `ConfirmDialog`, `QueryErrorState`

[Back to the index](../README.md)
