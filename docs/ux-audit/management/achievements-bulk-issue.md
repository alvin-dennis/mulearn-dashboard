# Bulk issue

| | |
|---|---|
| **Route** | `/dashboard/management/manage-achievements/bulk-issue` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 5 medium, 3 low |

Expects admins to copy achievement IDs into a file.

**What makes this page its own:** Three steps on one path, ending in a receipt you can file.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Bulk issue, laptop](../assets/existing/code_management_achievements-bulk-issue.webp)

**Phone**

![Existing: Bulk issue, phone](../assets/existing/code_management_achievements-bulk-issue-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Bulk issue](../assets/proposed/management_achievements-bulk-issue.light.webp)

### Dark theme

![Proposed, dark: Bulk issue](../assets/proposed/management_achievements-bulk-issue.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Wrong file | This file can't be used | It needs muid and achievement_id columns. | Download template |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | "Copy ID" is part of the instructions. | [`bulk-issue-panel.tsx:146`](../../../src/features/achievements/components/bulk-issue-panel.tsx#L146) | Search by name, then download a template with that ID already filled in. |
| 2 | Medium | The size limit appears after a failed upload. | [`bulk-issue-panel.tsx:73`](../../../src/features/achievements/components/bulk-issue-panel.tsx#L73) | "Up to 10 MB" beside the button. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | Medium | **No page `h1`; the only way back is a footer "Cancel"** (MGT-ACH-BULK-01). Title is `<h2>` ([`bulk-issue-panel.tsx:146`](../../../src/features/achievements/components/bulk-issue-panel.tsx#L146)). The only navigation is "Cancel" at the bottom (line 292), which stays labelled "Cancel" even after a completed import. | Module tab shell (MGT-ACH-01); if kept, rename to "Back to achievements" and place a `ChevronLeft` back link above the title. | The cited code is unchanged |
| 4 | Medium | **Workflow makes admins copy UUIDs into the sheet by hand** (MGT-ACH-BULK-02). Step 1 exists only so admins can look up an achievement, click "Copy ID" and paste a UUID into every row of their spreadsheet ([`bulk-issue-panel.tsx:157-237,`](../../../src/features/achievements/components/bulk-issue-panel.tsx#L157)). The lookup has no effect on the upload itself. | Make Step 1 "Choose achievement (optional)": if chosen, the sheet needs only a `muid` column and the page applies the chosen ID to every row (client-side or via an extra form field — Needs backend check). Otherwise keep the two-column format. Rename Step 1 accordingly and show the ID only in a "Copy ID" tooltip. | The cited code is unchanged |
| 5 | Medium | **Results header shows a green check even when every row failed** (MGT-ACH-BULK-03). "Import Results Summary" always has a `CheckCircle2 text-success` icon ([`bulk-issue-panel.tsx:318-320`](../../../src/features/achievements/components/bulk-issue-panel.tsx#L318)). "Eligibility Granted" (360) is unexplained jargon next to "Successfully Issued". Failed rows can be read on screen but not downloaded (406-430). | Icon/colour by outcome (all OK → success, some failed → warning `AlertTriangle`, none issued → destructive). Add a one-line explanation under "Eligibility granted" (e.g. "users made eligible to claim; no VC issued yet" — confirm wording with backend). Add "Download failed rows (.csv)". | The cited code is unchanged |
| 6 | Medium | **Achievement lookup combobox has no label or ARIA** (MGT-ACH-BULK-04). The `Combobox` is rendered with a placeholder only ([`bulk-issue-panel.tsx:170-177`](../../../src/features/achievements/components/bulk-issue-panel.tsx#L170)). The shared `Combobox` itself is an `Input` plus a hand-rolled `div` list with no `role="combobox"`/`listbox`/`option` or `aria-expanded` ([`combobox.tsx:110-180`](../../../src/components/ui/combobox.tsx#L110)). | Add `<Label htmlFor>` "Achievement"; fix the shared `Combobox` once (Command + Popover) so every page benefits. | The cited code is unchanged |
| 7 | Low | **File errors only as toasts; submit disabled without a reason** (MGT-ACH-BULK-05). Oversized file → `toast.error("File size exceeds 10MB limit")` and the file is dropped ([`bulk-issue-panel.tsx:72-75`](../../../src/features/achievements/components/bulk-issue-panel.tsx#L72)); the 10 MB limit isn't stated near the upload (277). "Issue Achievements" is disabled until a file is chosen (298) with no hint. The shared `FileUpload` remove button has no `aria-label` ([`file-upload.tsx:69`](../../../src/components/ui/file-upload.tsx#L69)). | Inline error under the drop zone (`role="alert"`); helper text "Excel (.xlsx,.xls), max 10 MB"; keep the button enabled and show "Choose a spreadsheet first" inline on click, or add that as helper text. | The cited code is unchanged |
| 8 | Low | **Copied ID is 11px and truncated on mobile; ad-hoc button styles** (MGT-ACH-BULK-06). "(ID: …)" is `text-[11px] … truncate max-w-[140px]` on mobile ([`bulk-issue-panel.tsx:193-195`](../../../src/features/achievements/components/bulk-issue-panel.tsx#L193)), so the admin can't verify what they're copying. Buttons use bespoke `rounded-full`/`text-white` styles (258, 290, 299) unlike every other admin page ([DS-08](../shared/design-direction.md)). | `text-xs`, show the last 8 chars (`…3f9c1a2b`) with the full ID in a tooltip; use default `Button` variants. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 9 | Low | **Template download revokes the blob URL immediately after a detached click** (MGT-ACH-BULK-B1). The anchor is never attached to the document and `URL.revokeObjectURL(url)` runs synchronously right after `a.click()` ([`bulk-issue-panel.tsx:98-103`](../../../src/features/achievements/components/bulk-issue-panel.tsx#L98)); some browsers start the download asynchronously and may get a revoked URL (works in Chromium). | `achievement_bulk_import_template.xlsx` downloads. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Combobox fixed `md:w-96`; step layout fine. |
| Tablet 768×1024 | Fine. |
| Mobile 390×844 | Step 1 chip + Copy + Reset wrap (`flex-wrap`, line 181) — good; ID truncated (BULK-06). Template button `self-start` under the description — good. Stat cards stack (`sm:grid-cols-3`). Failed-rows table has 3 short columns, fits. Footer buttons 36px tall ([DS-09](../shared/forms.md)). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Combobox unlabelled, no ARIA (shared component) | [`combobox.tsx:110-180`](../../../src/components/ui/combobox.tsx#L110) | Medium | Label + Command-based combobox |
| File error toast-only; `FileUpload` remove button unlabelled | [`bulk-issue-panel.tsx:72-75`](../../../src/features/achievements/components/bulk-issue-panel.tsx#L72), [`file-upload.tsx:69`](../../../src/components/ui/file-upload.tsx#L69) | Low | Inline `role="alert"`, `aria-label` |
| "Copied" feedback only visual + toast | [`bulk-issue-panel.tsx:207-211`](../../../src/features/achievements/components/bulk-issue-panel.tsx#L207) | Low | Fine with sonner's live region; verify |
| Failure reasons `text-xs text-destructive` | [`bulk-issue-panel.tsx:137`](../../../src/features/achievements/components/bulk-issue-panel.tsx#L137) | Low | `text-sm` |

## Table, modal, sheet or page?

Page with three steps; failed rows in a paged **table**.

## Data and images kept

Nothing is removed. Achievement ID lookup and copy, template, spreadsheet upload (muid and achievement_id), results: Successfully Issued, Eligibility Granted, Failed Rows with Row, MuID, Reason.

## Field check

10 of the 11 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Processing.

## Components

- **Reuse as they are:** `StepperHeader`, `Combobox`, `FileUpload`, `Table`, `Alert`

[Back to the index](../README.md)
