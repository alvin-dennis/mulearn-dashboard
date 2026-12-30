# Affiliations

| | |
|---|---|
| **Route** | `/dashboard/management/organizations/affiliation` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 5 medium, 4 low |

A simple list with more columns than it needs.

**What makes this page its own:** The number of colleges is the headline, so nobody deletes a university by accident.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Affiliations, laptop](../assets/existing/code_management_organizations-affiliation.webp)

**Phone**

![Existing: Affiliations, phone](../assets/existing/code_management_organizations-affiliation-phone.webp)

**Dialog: Create Affiliation**

![Existing: Affiliations, dialog: create affiliation](../assets/existing/code_management_organizations-affiliation.modal-create-affiliation.webp)

**Dialog: Delete Affiliation**

![Existing: Affiliations, dialog: delete affiliation](../assets/existing/code_management_organizations-affiliation.modal-delete.webp)

**Dialog: Edit Affiliation**

![Existing: Affiliations, dialog: edit affiliation](../assets/existing/code_management_organizations-affiliation.modal-edit.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Affiliations](../assets/proposed/management_organizations-affiliation.light.webp)

### Dark theme

![Proposed, dark: Affiliations](../assets/proposed/management_organizations-affiliation.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | Four audit columns outweigh the two useful ones. | [`affiliation-view.tsx:144`](../../../src/features/organizations/components/affiliation/affiliation-view.tsx#L144) | Stack them into Created and Updated. |
| 2 | Medium | Deleting one in use needs a warning. | [`affiliation-view.tsx:192`](../../../src/features/organizations/components/affiliation/affiliation-view.tsx#L192) | "12 organizations use KTU." |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | Medium | **No `h1`; decorative "Management" eyebrow; no back link** (MGT-ORG-AFF-01). Title "Organization Affiliations" is rendered by `CardTitle`, which is a `div` ([`card.tsx:31-38`](../../../src/components/ui/card.tsx#L31)), at `affiliation-view.tsx:143-145`; above it an eyebrow pill "Management" with a Handshake icon (`:139-142`). No link back to Organization Hub. | `PageHeader title="University affiliations" description="Universities that colleges can be affiliated to." action={<Button>Add affiliation</Button>}` and a breadcrumb "Management › Organizations › Affiliations"; drop the eyebrow. | The cited code is unchanged |
| 4 | Medium | **Delete confirmation is generic and hides impact the page already knows** (MGT-ORG-AFF-02). Delete uses the legacy `Table` modal with fixed text "Are you sure you want to delete this affiliation? Organizations linked to it may be affected." (`affiliation-view.tsx:190-193`). The row already has `organization_count` (`:30-34`). Row icons are labelled just "Edit"/"Delete" ([`Table.tsx:237-275`](../../../src/components/dashboard/table/Table.tsx#L237)). | `ConfirmDialog variant="destructive" title="Delete “{title}”?" description="{n} colleges are linked to this affiliation and will lose it."`; disable delete (with tooltip) if the backend refuses linked affiliations; `aria-label="Delete {title}"`. | The cited code is unchanged |
| 5 | Low | **Sort buttons unlabeled and can't return to default order** (MGT-ORG-AFF-03). `THead` renders an icon-only `Button` with `ArrowUpDown` and no `aria-label` ([`Thead.tsx:44-51`](../../../src/components/dashboard/table/Thead.tsx#L44)); `handleSort` toggles only `title` ↔ `-title` (`affiliation-view.tsx:110-113`) and never shows the current direction. | Use `nextSortState`; give `THead` sort buttons `aria-label="Sort by {Label}"` and an arrow reflecting direction (shared fix). | The cited code is unchanged |
| 6 | Low | **Audit columns vanish below `lg`/`xl` without an alternative** (MGT-ORG-AFF-04). Created By is `hidden lg:table-cell`; Created On / Updated By / Updated On are `hidden xl:table-cell` (`:35-58`). | Show "Updated {date} by {name}" as a muted second line under the title for `< xl`, or in the edit dialog. | From the second audit |
| 7 | Low | **Button accessible name differs from its visible text; form errors not linked** (MGT-ORG-AFF-05). Visible "Add Affiliation" but `aria-label="Create affiliation"` (`:151-155`) — violates label-in-name (WCAG 2.5.3) for voice users. In the dialog the error `<p>` is not referenced by `aria-describedby`/`aria-invalid` (`affiliation-form-dialog.tsx:91-99`). | Remove the `aria-label`; use `FormField`/`FormMessage`. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 8 | Medium | **Legacy delete modal has no pending state; failure leaves it open with an unhandled rejection** (MGT-ORG-AFF-B1). `Modal`'s confirm runs `await click?.(id); setIsOpen(false)` with no disabled/pending state ([`Modal.tsx:46-56`](../../../src/components/dashboard/table/Modal.tsx#L46)); `handleDeleteRow` awaits `mutateAsync` without `try/catch` (`affiliation-view.tsx:115-118`), so a failure throws out of the click handler (unhandled promise rejection) and the modal stays open; double clicks send two DELETEs. The hook toasts the error ([`use-affiliations.ts:80-93`](../../../src/features/organizations/hooks/use-affiliations.ts#L80)). | Button disabled while deleting; on error the modal stays open with feedback and no console error. | The cited code is unchanged |
| 9 | Low | **List API errors render as "No data to display"** (MGT-ORG-AFF-B2). Neither the page nor the hook (`use-affiliations.ts:27-36`) surfaces the error; `DataTableErrorBoundary` only catches render throws ([DS-11](../shared/states.md)). | Error state. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | All 6 columns visible at ≥ 1280 px. |
| Tablet 768×1024 | Title + Organizations only (others hidden) — fits; inner `md:min-w-[600px]`. |
| Mobile 390×844 | Header button full width; `TableTop` stacks; 2 data columns + actions fit without scroll. Action icons `size="icon"` (36 px, [DS-09](../shared/forms.md)). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| `TableTop` search input has no label | [`SearchBar.tsx`](../../../src/components/dashboard/table/SearchBar.tsx) | Medium | `aria-label` in shared component |

## Modals and sheets

**Drawn above:** Edit affiliation; Delete Kannur University?; Create affiliation.

## Table, modal, sheet or page?

Paged **table**. Add and edit in a **dialog**: one field.

## Data and images kept

Nothing is removed. Title, Organizations, Created By, Created On, Updated By, Updated On.

## Field check

6 of the 10 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Created By; Created On; Updated By; Updated On.

## Components

- **Reuse as they are:** `Table`, `SearchBar`, `Dialog`, `ConfirmDialog`, `QueryErrorState`

[Back to the index](../README.md)
