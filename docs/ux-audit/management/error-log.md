# Error log

| | |
|---|---|
| **Route** | `/dashboard/management/error-log` |
| **Score today** | 4/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 critical, 2 high, 5 medium, 1 low |

One click on Clear wipes a whole log file, and the errors themselves are cut short in the table.

**What makes this page its own:** One line says what broke and where; the long trace waits in a sheet.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Error log, laptop](../assets/existing/code_management_error-log.webp)

**Phone**

![Existing: Error log, phone](../assets/existing/code_management_error-log-phone.webp)

**Dialog: Dismiss Log Entry**

![Existing: Error log, dialog: dismiss log entry](../assets/existing/code_management_error-log.modal-delete.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Error log](../assets/proposed/management_error-log.light.webp)

### Dark theme

![Proposed, dark: Error log](../assets/proposed/management_error-log.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| All quiet | No errors in this log | That's good news. | Request log |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Critical | "Clear" empties the log file immediately, beside Download, with no confirmation. | [`error-log-page.tsx:146`](../../../src/features/error-log/components/error-log-page.tsx#L146). Also in the second audit (MGT-ERR-01) | `ConfirmDialog`, with Download offered first. |
| 2 | High | When the log fails to load, the page looks as if there are no errors. | [`error-log-page.tsx:67`](../../../src/features/error-log/components/error-log-page.tsx#L67) | `QueryErrorState`. |
| 3 | High | Messages and paths have no detail view. | [`error-log-page.tsx:43`](../../../src/features/error-log/components/error-log-page.tsx#L43) | Row opens a sheet with Copy. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **Fixed column widths make a ~1,500 px table with no detail view** (MGT-ERR-02). The column widths are `w-32`, `w-[500px]`, `w-24`, `w-80`, `w-48` and `w-64`, plus Sl.no and Action ([`error-log-page.tsx:48-60`](../../../src/features/error-log/components/error-log-page.tsx#L48)). Long messages and stack traces wrap with `break-words` ([`Table.tsx:184`](../../../src/components/dashboard/table/Table.tsx#L184)), so rows grow very tall. There is no expand or detail view. | Show Timestamp, Type chip, Method + Path (mono, truncated) and the first line of Message (`line-clamp-1 font-mono text-xs`). Clicking a row opens a `Sheet` with the full message in a `<pre>`, MUID, a Copy button and Dismiss. | The cited code is unchanged |
| 5 | Medium | **Six high-emphasis buttons, and an undefined `xs:` breakpoint** (MGT-ERR-03). Each of the three groups has a filled "Download" (`variant="default"`) and a red "Clear" ([`error-log-page.tsx:127-151`](../../../src/features/error-log/components/error-log-page.tsx#L127)), so the page opens with six strong buttons. `isDownloading` / `isClearing` disable all three buttons of a kind at once with no spinner ([`error-log-page.tsx`](../../../src/features/error-log/components/error-log-page.tsx), [`error-log-page.tsx`](../../../src/features/error-log/components/error-log-page.tsx)). The classes `xs:w-auto` / `xs:flex-none` ([`error-log-page.tsx`](../../../src/features/error-log/components/error-log-page.tsx), [`error-log-page.tsx`](../../../src/features/error-log/components/error-log-page.tsx), [`error-log-page.tsx`](../../../src/features/error-log/components/error-log-page.tsx)) do nothing, because no `xs` breakpoint is defined in `globals.css`, and this is the only file that uses it. | Use one compact row per log file: name, size/updated time, an outline "Download" with a spinner while its own request is pending (track `variables` of the mutation), and a `⋯` menu containing "Clear log…". Remove the `xs:` classes. | The cited code is unchanged |
| 6 | Medium | **No sort, type filter or time range for logs** (MGT-ERR-04). Every column is `isSortable: false` and `onIconClick={() => {}}` ([`error-log-page.tsx:48-60`](../../../src/features/error-log/components/error-log-page.tsx#L48), [`error-log-page.tsx`](../../../src/features/error-log/components/error-log-page.tsx)). The only filter is search across five fields ([`error-log-page.tsx`](../../../src/features/error-log/components/error-log-page.tsx)). | Sort newest first by default, with a clickable Timestamp header. Add a type `Select` (All / Error / Root / Request), a method filter, and a "Last 1h / 24h / 7d" range. All can be client-side, because the API already returns everything. | The cited code is unchanged |
| 7 | Medium | **Fetch errors show as "No data to display"** (MGT-ERR-06). `const { data: rows = [], isLoading } = useErrorLog()` ([`error-log-page.tsx:67`](../../../src/features/error-log/components/error-log-page.tsx#L67)). Errors are ignored ([DS-11](../shared/states.md)). | Render `QueryErrorState` with retry. For a real empty state, use `StateDisplay` with a check icon and the text "No log entries". | The cited code is unchanged |
| 8 | Low | **"Dismiss" vs "Delete" wording mismatch** (MGT-ERR-05). The modal title is "Dismiss Log Entry" ([`error-log-page.tsx:184`](../../../src/features/error-log/components/error-log-page.tsx#L184)), but the row button is a trash icon labelled "Delete" ([`Table.tsx:264-276`](../../../src/components/dashboard/table/Table.tsx#L264)) and the confirm button also says "Delete" ([`Modal.tsx:55`](../../../src/components/dashboard/table/Modal.tsx#L55)). | Pick one verb. If the entry is deleted, title it "Delete log entry?". If it is only hidden, use an `EyeOff` icon and a "Dismiss" button. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 9 | Medium | **Dismissing the last entry on the last page strands the user on an empty page** (MGT-ERR-B1). `page` isn't clamped after `filtered` shrinks ([`error-log-page.tsx:91-92`](../../../src/features/error-log/components/error-log-page.tsx#L91)). The empty slice renders "No data to display", and the shared table hides the pagination when there are no rows ([`Table.tsx:303-309`](../../../src/components/dashboard/table/Table.tsx#L303)), so there is no Previous button. The same happens after "Clear" while on page > 1. | Clamp `page` to `Math.max(1, totalPages)` in an effect, or compute `const safePage = Math.min(page, Math.max(1, totalPages))`. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | The table (~1,500 px of fixed widths) overflows next to the sidebar. Horizontal scroll with a hidden scrollbar ([DS-01](../shared/design-direction.md)). |
| Tablet 768×1024 | The toolbar groups wrap. Each group's buttons take `flex-1` (the `xs:` classes never apply). |
| Mobile 390×844 | The groups stack full width, so 3 × (label + 2 buttons) is about 200 px of toolbar before the table. The table is unusable without the detail-sheet pattern (MGT-ERR-02). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Download/Clear buttons have specific `aria-label`s | [`error-log-page.tsx:134`](../../../src/features/error-log/components/error-log-page.tsx#L134), [`error-log-page.tsx`](../../../src/features/error-log/components/error-log-page.tsx) | — | No change needed |
| Row delete button labelled only "Delete" (not row-specific) | [`Table.tsx:264-276`](../../../src/components/dashboard/table/Table.tsx#L264) | Low | `aria-label="Delete log entry {timestamp}"` |
| Shared search/sort controls unlabelled | [`SearchBar.tsx:76-86`](../../../src/components/dashboard/table/SearchBar.tsx#L76) | Medium | `aria-label` |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Clear log | No confirmation | Name the log and offer the download |
| Delete entry | Table's own confirmation | Keep |

**Drawn above:** IntegrityError; Clear the error log?.

## Table, modal, sheet or page?

Paged **table** with a **sheet** for the trace. Clear and dismiss use `ConfirmDialog`.

## Data and images kept

Nothing is removed. Error, Root and Request logs; type, message, method, path, timestamp, muid, request body, traceback; download, clear, dismiss one.

## Field check

9 of the 9 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `Table`, `SearchBar`, `DropdownMenu`, `Badge`, `Sheet`, `ConfirmDialog`, `QueryErrorState`
- **New shared component:** `RowDetailsSheet` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
