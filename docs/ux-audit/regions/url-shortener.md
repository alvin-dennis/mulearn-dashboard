# Short links

| | |
|---|---|
| **Route** | `/dashboard/url-shortener` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 7 medium, 4 low |

Works, but the short link, the thing people came for, is one of seven equal columns.

**What makes this page its own:** Every link shows its short and long form in one cell, with Copy where your eye already is.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Short links, laptop](../assets/existing/code_regions_url-shortener.webp)

**Phone**

![Existing: Short links, phone](../assets/existing/code_regions_url-shortener-phone.webp)

**Dialog: Create Short URL**

![Existing: Short links, dialog: create short url](../assets/existing/code_regions_url-shortener.modal-create-new-url.webp)

**Dialog: Delete**

![Existing: Short links, dialog: delete](../assets/existing/code_regions_url-shortener.modal-delete.webp)

**Dialog: Edit Short URL**

![Existing: Short links, dialog: edit short url](../assets/existing/code_regions_url-shortener.modal-edit.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Short links](../assets/proposed/regions_url-shortener.light.webp)

### Dark theme

![Proposed, dark: Short links](../assets/proposed/regions_url-shortener.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No short links yet | Make a link people can type from a poster. | Create New URL |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | "Are you sure you want to delete this short URL?" names nothing. | [`url-shortener-view.tsx:168`](../../../src/features/url-shortener/components/url-shortener-view.tsx#L168). Also in the second audit (URL-04) | "Delete mulearn.org/r/jam? Printed QR codes and posts will stop working." |
| 2 | Medium | No clear Copy action after creating. | [`url-shortener-view.tsx`](../../../src/features/url-shortener/components/url-shortener-view.tsx) | Copy beside each link. |
| 3 | Medium | The page has an extra label, "URL Management", above "URL Shortener". | [`url-shortener-view.tsx:117`](../../../src/features/url-shortener/components/url-shortener-view.tsx#L117) | One title. |
| 4 | Low | Menu spelling: "Url Shortner". | [`nav-config.ts:610`](../../../src/lib/nav-config.ts#L610) | "Url Shortener". |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | Medium | **Sidebar label typo "Url Shortner", and the page has no h1** (URL-01). The nav item title is `"Url Shortner"` (nav-config.ts:584), misspelled and wrongly cased. On the page, the title is a `CardTitle` `<div>` (url-shortener-view.tsx:119), so the document has no `h1`. A decorative "URL Management" chip (:115-118) adds a third name. | Rename the nav item to "URL Shortener". Replace the Card/CardHeader with `<PageHeader title="URL Shortener" description="Create and manage mulearn.org/r/ short links." actions={<Button>Create link</Button>} />` and drop the chip. | From the second audit |
| 6 | Medium | **Row actions are four unlabelled-per-row icons, and analytics is hidden among them** (URL-02). The shared `Table` renders ghost icon buttons with generic labels "View analytics", "Copy", "Edit", "Delete" (Table.tsx:213-277). Every row's buttons sound identical to a screen reader. Rows are not clickable (no `onRowClick`), so analytics, arguably the most common action after copy, is a 32px TrendingUp icon. | Use `customActionRender`: an inline "Copy" button with text, plus a `⋯` `DropdownMenu` (`aria-label="Actions for {title}"`) containing Analytics, Edit and Delete. Make the Title cell a link to `/dashboard/url-shortener/{id}/analytics`. | From the second audit |
| 7 | Medium | **The 7-column table has no mobile layout, and long URLs stretch rows** (URL-03). Sl.No + Title, Short URL, Long URL, Created By, Updated By, Created On, Updated On + a 4-button action column (url-shortener-view.tsx:21-29). Cells use `break-words` (Table.tsx:184), so a long destination URL wraps into a tall column. The only mobile handling is `overflow-x-auto` with hidden scrollbars (Table.tsx:150, [DS-01](../shared/design-direction.md), [DS-14](../shared/tables.md)). | Cut the desktop columns to Title (with short URL under it in mono), Destination (truncated with `title` tooltip), Clicks (if the API provides it), Updated (relative date) and Actions. Move Created By/On and Updated By into the analytics page. Below `md`, render two-line rows: title + copy button, then `mulearn.org/r/alias → destination`. | From the second audit |
| 8 | Medium | **No error state for the list** (URL-06). Only `data` and `isLoading` are read from `useShortUrlsList` (url-shortener-view.tsx:42). On failure the table shows "No data to display" (Table.tsx:305-309). There is no `DataTableErrorBoundary` (Manage IG uses one, manage-ig-table.tsx:233). | If `isError`, render `InlineErrorFallback` with `refetch`. For the true empty state, show `StateDisplay` with a "Create your first link" button. | From the second audit |
| 9 | Low | **Copy gives no fallback and builds the link from a hard-coded domain** (URL-05). `navigator.clipboard.writeText(fullUrl); toast.success(...)` (url-shortener-view.tsx:98-102) runs without `await` or catch, so "copied" is shown even when the clipboard is denied. The domain `https://mulearn.org/r/` is hard-coded here, in the form prefix (url-shortener-form-modal.tsx:158) and in the analytics page. | Reuse the analytics page's `CopyBtn` (await, error toast, check-mark feedback) and move the base URL to one constant or env var. | From the second audit |
| 10 | Low | **Per-page options [5…100] and a decorative header wrapper** (URL-07). `perPageOptions={[5, 10, 20, 50, 100]}` (url-shortener-view.tsx:141) differs from the other tables (10/20/50 on Zonal and District, 10/25/50 on Manage IG). There are ad-hoc max-width overrides on the search bar (:146-148) and a transparent `Card` wrapper (:111). | Standardise per-page to `[10, 20, 50]` across `TableTop` users and drop the className overrides. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 11 | Medium | **Delete confirm button has no pending state (double delete possible)** (URL-B1). The shared `Modal` confirm button is never disabled. It awaits `click(id)` and only then closes (Modal.tsx:46-55), so each extra click sends another delete. If the first request fails, the modal still closes (the `setIsOpen(false)` runs after the swallowed error, url-shortener-view.tsx:78-83). This affects every page that uses `Table`'s `onDeleteClick`/`onVerifyClick`. | The button disables while the request runs, and the modal closes after success. | From the second audit |
| 12 | Low | **"Short URL copied" shown even when the copy fails** (URL-B2). `writeText` isn't awaited, so the success toast fires anyway (url-shortener-view.tsx:100-101). The promise rejection is unhandled. | An error message. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 7 data columns + Sl.No + actions. Long URLs wrap into tall rows (URL-03). |
| Tablet 768×1024 | Horizontal scroll with hidden scrollbar ([DS-01](../shared/design-direction.md)). The header row is `flex items-end justify-between` (url-shortener-view.tsx:113), so title and button stay side by side. Fine. |
| Mobile 390×844 | The header doesn't wrap (`flex` without `flex-wrap`, :113). "Create New URL" plus the title at `text-2xl` fit tightly at 390px. The table has to be scrolled sideways to reach the actions. The dialog is fine (`sm:` widths in the form modal). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Sort buttons unlabelled | Thead.tsx:43-51 | Medium | See ZONAL-04 |
| The create/edit dialog is good: `Label htmlFor`, inline errors, `isPending` | url-shortener-form-modal.tsx:111-200 | — | Keep as the reference pattern; add `aria-describedby` linking errors to inputs |
| Touch targets ([DS-09](../shared/forms.md)), hidden scrollbars ([DS-01](../shared/design-direction.md)) | This page | Low |  |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Create New URL | Title, destination, alias | Show the full link while typing; Copy on success |

**Drawn above:** Create New URL.

## Table, modal, sheet or page?

Paged **table** with who and when stacked in one cell. Create stays a **dialog**: three fields.

## Data and images kept

Nothing is removed. Title, Short URL, Long URL, Created By, Updated By, Created On, Updated On; create, edit, delete, analytics.

## Field check

4 of the 8 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Created By; Updated By; Created On; Updated On.

## Components

- **Reuse as they are:** `Table`, `SearchBar`, `Dialog`, `ConfirmDialog`, `Button`

[Back to the index](../README.md)
