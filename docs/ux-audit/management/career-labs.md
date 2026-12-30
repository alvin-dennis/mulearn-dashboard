# Career Labs

| | |
|---|---|
| **Route** | `/dashboard/management/homepage/career-labs` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 2 high, 6 medium, 2 low |

Twelve or more columns for a list of job posts.

**What makes this page its own:** Openings show how many days they stay up, so expired ones never linger on the homepage.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Career Labs, laptop](../assets/existing/code_management_career-labs.webp)

**Phone**

![Existing: Career Labs, phone](../assets/existing/code_management_career-labs-phone.webp)

**Dialog: Create Hiring Posting**

![Existing: Career Labs, dialog: create hiring posting](../assets/existing/code_management_career-labs.modal-create-new-hiring-posting.webp)

**Dialog: Delete Hiring Posting**

![Existing: Career Labs, dialog: delete hiring posting](../assets/existing/code_management_career-labs.modal-delete-hiring-posting.webp)

**Dialog: Edit Hiring Posting**

![Existing: Career Labs, dialog: edit hiring posting](../assets/existing/code_management_career-labs.modal-edit-hiring-posting.webp)

**Dialog: Bulk Import via CSV**

![Existing: Career Labs, dialog: bulk import via csv](../assets/existing/code_management_career-labs.modal-open-bulk-import-dialog.webp)

**Dialog: Hiring post details**

![Existing: Career Labs, dialog: hiring post details](../assets/existing/code_management_career-labs.modal-view-hiring-posting.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Career Labs](../assets/proposed/management_career-labs.light.webp)

### Dark theme

![Proposed, dark: Career Labs](../assets/proposed/management_career-labs.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No openings listed | Add one and it shows on the homepage. | Add posting |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Too many columns for any laptop width. | [`hiring-table.tsx:33`](../../../src/features/career-labs/components/hiring-table.tsx#L33) | Five stacked columns. |
| 2 | High | No error state. | [`hiring-table.tsx:160`](../../../src/features/career-labs/components/hiring-table.tsx#L160) | `QueryErrorState`. |
| 3 | Medium | Expired posts look the same as open ones. | [`hiring-table.tsx:79`](../../../src/features/career-labs/components/hiring-table.tsx#L79) | "Closed" from Last Date. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **Three names for one page; no `h1`** (MGT-CLAB-01). The hub card, metadata and eyebrow say "Career Labs" ([`page.tsx:27`](../../../src/app/%28dashboard%29/dashboard/management/homepage/page.tsx#L27), [`page.tsx:8`](../../../src/app/%28dashboard%29/dashboard/management/homepage/career-labs/page.tsx#L8), [`hiring-table.tsx:158-161`](../../../src/features/career-labs/components/hiring-table.tsx#L158)). The title says "Hiring Postings" and it is a `CardTitle` `div`, not a heading ([`hiring-table.tsx:162-164`](../../../src/features/career-labs/components/hiring-table.tsx#L162)). | `PageHeader title="Career Labs" description="Hiring postings shown on the public homepage."`. Remove the eyebrow chip and keep "Hiring postings" as the table caption. | The cited code is unchanged |
| 5 | Medium | **Status filter looks like tabs but has no tab or toggle semantics** (MGT-CLAB-02). All / Ongoing / Previous are plain `<button type="button">`s whose selected state is shown only by colour and an underline ([`hiring-table.tsx:200-215`](../../../src/features/career-labs/components/hiring-table.tsx#L200)). There is no `role="tab"`, `aria-selected` or `aria-pressed`. | Use shadcn `Tabs` (`TabsList` + `TabsTrigger`), or a `ToggleGroup type="single"` with `aria-label="Posting status"`. Show counts in the labels ("Ongoing (12)"). | The cited code is unchanged |
| 6 | Medium | **Nested horizontal scroll containers** (MGT-CLAB-03). The table is wrapped in `overflow-x-auto` + `min-w-[700px]` ([`hiring-table.tsx:229-230`](../../../src/features/career-labs/components/hiring-table.tsx#L229)). The shared `Table` already has its own `overflow-x-auto` container and custom scroll indicator ([`Table.tsx:147-151`](../../../src/components/dashboard/table/Table.tsx#L147), [`Table.tsx`](../../../src/components/dashboard/table/Table.tsx)). | Remove the outer wrapper and let `Table` handle overflow, or render a card list below `md` (see Responsiveness). | The cited code is unchanged |
| 7 | Medium | **Required fields not marked in the posting form** (MGT-CLAB-04). The schema requires Title, Organization, Role and Posted Date ([`career-labs.schema.ts:47-50`](../../../src/features/career-labs/schemas/career-labs.schema.ts#L47)), but every `FormLabel` is plain ([`hiring-form-dialog.tsx:127-284`](../../../src/features/career-labs/components/hiring-form-dialog.tsx#L127)). The 12 fields are presented as equals in a 2-column grid ([`hiring-form-dialog.tsx:120`](../../../src/features/career-labs/components/hiring-form-dialog.tsx#L120)). | Add a `*` with `aria-hidden` and the text "Required" for screen readers to the required labels. Group the form into "Role" (title, organization, role, location, duration, vacancies), "Dates" (posted, last date) and "Links & extra". | The cited code is unchanged |
| 8 | Medium | **Delete modal has no pending state and gives no item name** (MGT-CLAB-05). The shared `Modal` awaits `click` with no `try`, no disabled state and no spinner ([`Modal.tsx:46-56`](../../../src/components/dashboard/table/Modal.tsx#L46)). The copy is "Are you sure you want to delete this hiring posting?" with no title ([`hiring-table.tsx:315-325`](../../../src/features/career-labs/components/hiring-table.tsx#L315)). | `ConfirmDialog title={`Delete "${posting.title}"?`} description="It will disappear from the public homepage." isPending={deleteMutation.isPending}`. | The cited code is unchanged |
| 9 | Low | **Vague primary action label** (MGT-CLAB-06). The primary button says only "Create" ([`hiring-table.tsx:186-194`](../../../src/features/career-labs/components/hiring-table.tsx#L186)). All three header buttons are `size="sm"`, so the primary action barely stands out. | Change the label to "New posting" at default size. Move Export and Bulk Import into a `⋯` menu or keep them as `variant="ghost"`. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 10 | Low | **Failed delete leaves the modal open with an unhandled rejection; double-delete possible** (MGT-CLAB-B1). `handleConfirmDelete` awaits `mutateAsync` ([`hiring-table.tsx:137-140`](../../../src/features/career-labs/components/hiring-table.tsx#L137)). `Modal` awaits it without `try/catch` ([`Modal.tsx:49-52`](../../../src/components/dashboard/table/Modal.tsx#L49)), so a rejection skips `setIsOpen(false)` and surfaces as an unhandled promise rejection. The button stays enabled, so repeat clicks send repeat requests. | Use `ConfirmDialog` with `isPending`, or wrap the call in `try/catch` inside `Modal` and disable the button while it is pending. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | All 10 columns from `xl` (1280 px). With the sidebar, it is close to overflowing. |
| Tablet 768×1024 | The audit columns are hidden (`hidden xl:table-cell`, [`hiring-table.tsx:63-81`](../../../src/features/career-labs/components/hiring-table.tsx#L63)), leaving 6 data columns + 3 icon actions within a `min-w-[700px]` block, so it scrolls sideways. |
| Mobile 390×844 | The header buttons wrap (good). The table needs about 700 px and scrolls with its pagination (MGT-CLAB-03). The dialog is `max-h-[90vh] overflow-y-auto` with a 1-column form below `sm` (good). |

Recommended: below `md`, show one card per posting: title + status chip, "Organization · Location", "Last date · N vacancies", and a `⋯` menu.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Row action labels not row-specific ("Edit hiring posting") | [`hiring-table.tsx:248`](../../../src/features/career-labs/components/hiring-table.tsx#L248), [`hiring-table.tsx`](../../../src/features/career-labs/components/hiring-table.tsx), [`hiring-table.tsx`](../../../src/features/career-labs/components/hiring-table.tsx) | Low | `aria-label={`Edit ${hiring.title}`}` |
| Shared sort/search unlabelled | [`Thead.tsx:44-52`](../../../src/components/dashboard/table/Thead.tsx#L44) | Medium | `aria-label` |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Add / Edit posting | 12 fields in a dialog | Sheet in three groups |
| View posting | Dialog | Same sheet, read-only |
| CSV import | Dialog | Keep; list the rows that failed |

**Drawn above:** Edit posting; Bulk Import via CSV; Delete this posting?; Backend Engineer (Python).

## Table, modal, sheet or page?

Paged **table**. View opens in a **sheet**; add and edit in a **sheet**: twelve fields. Import is a **dialog**.

## Data and images kept

Nothing is removed. Title, organization, role, location, duration, posted date, last date, vacancies, remuneration, apply link, job description link, extra content, created and updated by and on; All, Ongoing and Previous; add, view, edit, delete, CSV export and import with row errors.

## Field check

30 of the 33 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Create new hiring posting; Upload CSV File; Success.

## Components

- **Reuse as they are:** `Table`, `SearchBar`, `Badge`, `Sheet`, `Form`, `CustomDateTimePicker`, `FileUpload`, `ConfirmDialog`

[Back to the index](../README.md)
