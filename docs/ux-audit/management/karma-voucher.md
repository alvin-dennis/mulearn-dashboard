# Karma vouchers

| | |
|---|---|
| **Route** | `/dashboard/management/karma-voucher` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 6 medium, 2 low |

Gives out karma, using free text for the month and week.

**What makes this page its own:** Vouchers look like vouchers: the amount big on the stub, the person and the code beside it.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Karma vouchers, laptop](../assets/existing/code_management_karma-voucher.webp)

**Phone**

![Existing: Karma vouchers, phone](../assets/existing/code_management_karma-voucher-phone.webp)

**Dialog: Add Voucher**

![Existing: Karma vouchers, dialog: add voucher](../assets/existing/code_management_karma-voucher.modal-add-voucher.webp)

**Dialog: Bulk Import Vouchers**

![Existing: Karma vouchers, dialog: bulk import vouchers](../assets/existing/code_management_karma-voucher.modal-bulk-import.webp)

**Dialog: Delete Voucher**

![Existing: Karma vouchers, dialog: delete voucher](../assets/existing/code_management_karma-voucher.modal-delete.webp)

**Dialog: Edit Voucher**

![Existing: Karma vouchers, dialog: edit voucher](../assets/existing/code_management_karma-voucher.modal-edit.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Karma vouchers](../assets/proposed/management_karma-voucher.light.webp)

### Dark theme

![Proposed, dark: Karma vouchers](../assets/proposed/management_karma-voucher.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No vouchers yet | Promise karma to someone. | Add Voucher |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Month and week are typed ("August", "W3"), so spellings will differ. | [`add-voucher-dialog.tsx:136`](../../../src/features/karma-voucher/components/add-voucher-dialog.tsx#L136) | `Select` with the same values. |
| 2 | Medium | The task is a typed hashtag. | [`add-voucher-dialog.tsx:114`](../../../src/features/karma-voucher/components/add-voucher-dialog.tsx#L114) | Search tasks. |
| 3 | Medium | No final check before giving karma. | [`karma-voucher-page.tsx:74`](../../../src/features/karma-voucher/components/karma-voucher-page.tsx#L74) | A sentence: "Demo One can claim 200 karma." |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **No `h1`, wrong section eyebrow, singular/plural naming drift** (MGT-KV-01). The eyebrow says "System Management" ([`karma-voucher-page.tsx:72-75`](../../../src/features/karma-voucher/components/karma-voucher-page.tsx#L72)), but the parent hub is "System & Configurations". The title "Karma Vouchers" is a `CardTitle` `div` ([`karma-voucher-page.tsx`](../../../src/features/karma-voucher/components/karma-voucher-page.tsx)). The card and metadata say "Karma Voucher" ([`page.tsx:7`](../../../src/app/%28dashboard%29/dashboard/management/karma-voucher/page.tsx#L7)). There is no back link. | `PageHeader title="Karma vouchers" description="Issue one-time karma codes for tasks."` plus a breadcrumb `Management › System › Karma vouchers`. Rename the card to the plural. | The cited code is unchanged |
| 5 | Medium | **Bulk-import dialog is hard-coded for dark mode and the file input is unlabelled** (MGT-KV-02). The dropzone uses `border-neutral-700`, `text-neutral-400`, and a file button with `file:bg-neutral-800 file:text-white` ([`karma-voucher-page.tsx:172-180`](../../../src/features/karma-voucher/components/karma-voucher-page.tsx#L172)). The muted error MUID is `text-neutral-500` ([`karma-voucher-page.tsx`](../../../src/features/karma-voucher/components/karma-voucher-page.tsx)). The "Upload XLSX file" text is a `<p>`, not a `<label>`. | Use tokens (`border-border`, `text-muted-foreground`, `file:bg-secondary file:text-secondary-foreground`). Wrap the area in `<label htmlFor="voucher-file">` with the text "Choose an.xlsx file or drag it here". Show the chosen file name and size. | The cited code is unchanged |
| 6 | Medium | **Add dialog: cramped 3-column row and free-text Month/Week** (MGT-KV-03). Karma, Month and Week sit in `grid grid-cols-3 gap-4` with no breakpoint ([`add-voucher-dialog.tsx:122-153`](../../../src/features/karma-voucher/components/add-voucher-dialog.tsx#L122)). Month ("e.g. August") and Week ("e.g. W3") are free-text `Input`s ([`add-voucher-dialog.tsx`](../../../src/features/karma-voucher/components/add-voucher-dialog.tsx)). | Use `grid-cols-1 sm:grid-cols-3`. Make Month a `Select` (January–December) and Week a `Select` (W1–W5), or use one "Period" month picker that derives both. | The cited code is unchanged |
| 7 | Medium | **"User" label not associated with the MUID search** (MGT-KV-04). `<Label>User</Label>` has no `htmlFor`, and `MuidSearchInput` receives no `id` or `aria-label` ([`add-voucher-dialog.tsx:87-104`](../../../src/features/karma-voucher/components/add-voucher-dialog.tsx#L87)). The error is a plain `<p>` that isn't linked through `aria-describedby` ([`add-voucher-dialog.tsx`](../../../src/features/karma-voucher/components/add-voucher-dialog.tsx)). | Pass `id="voucher-user"` to `MuidSearchInput` (forward it to the input) and set `htmlFor="voucher-user"`. Link the error with `aria-describedby`. | The cited code is unchanged |
| 8 | Low | **"Claimed" shown as Yes/No text; no claimed filter** (MGT-KV-05). The boolean `claimed` falls through to the table's generic formatter, which renders "Yes"/"No" ([`karma-voucher-page.tsx:121`](../../../src/features/karma-voucher/components/karma-voucher-page.tsx#L121), [`Table.tsx:54`](../../../src/components/dashboard/table/Table.tsx#L54)). The toolbar has no Claimed/Unclaimed filter. | Render a chip (`Claimed` with a check, `Unclaimed` muted) and add a status `Select` to the toolbar. | The cited code is unchanged |
| 9 | Low | **Delete confirmation omits the voucher and its state** (MGT-KV-06). "Are you sure you want to delete this karma voucher?" ([`karma-voucher-page.tsx:129-131`](../../../src/features/karma-voucher/components/karma-voucher-page.tsx#L129)) names neither the code nor the user, and doesn't warn when the voucher is already claimed. The shared `Modal` has no pending state ([`Modal.tsx:46-56`](../../../src/components/dashboard/table/Modal.tsx#L46)). | `ConfirmDialog title={`Delete voucher ${code}?`} description={claimed ? "Already claimed by X — deleting will not remove awarded karma." : "Issued to X."}`. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 9 columns (Sl.no + 7 + actions) fit. |
| Tablet 768×1024 | The header buttons sit beside the title. The table scrolls ([DS-14](../shared/tables.md)). |
| Mobile 390×844 | The header action row `flex gap-2` doesn't wrap ([`karma-voucher-page.tsx:80`](../../../src/features/karma-voucher/components/karma-voucher-page.tsx#L80)). Two `h-10` buttons of about 150 px each fit only just. The Add dialog's 3-column row is cramped (MGT-KV-03). The import footer `flex justify-between` holds three buttons and may overflow ([`karma-voucher-page.tsx`](../../../src/features/karma-voucher/components/karma-voucher-page.tsx)). |

Recommended: add `flex-wrap` to the header and the import footer, and use `grid-cols-1 sm:grid-cols-3` in Add.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Field errors not linked with `aria-describedby` | [`add-voucher-dialog.tsx:116-119`](../../../src/features/karma-voucher/components/add-voucher-dialog.tsx#L116) | Low | Use `FormField`/`FormMessage` |
| Row edit/delete icons labelled only "Edit"/"Delete" | [`Table.tsx:238-276`](../../../src/components/dashboard/table/Table.tsx#L238) | Low | Row-specific labels |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Add / Edit voucher | Person search, then four typed fields | Keep the person search; pickers for task, month and week |
| Delete voucher | Generic | Name the person, code and amount |

**Drawn above:** Add Voucher; Edit Voucher MU-7F2K91; Bulk Import Vouchers; Delete Voucher?.

## Table, modal, sheet or page?

Paged **table**, with the two newest as **voucher cards**. Add and edit in a **dialog**; bulk import has three steps.

## Data and images kept

Nothing is removed. Voucher code, user, muid, karma, claimed, task, hashtag, month, week, created by and on, updated by and on; add, edit, delete, bulk XLSX with template, Success and Failed rows (muid, karma, hashtag, month, week, description, event, error).

## Field check

16 of the 18 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Upload XLSX file; Import Summary.

## Components

- **Reuse as they are:** `Table`, `SearchBar`, `Badge`, `Dialog`, `MuidSearchInput`, `Combobox`, `Select`

[Back to the index](../README.md)
