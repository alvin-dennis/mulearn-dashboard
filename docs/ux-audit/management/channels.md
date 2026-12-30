# Channels

| | |
|---|---|
| **Route** | `/dashboard/management/channels` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 3 high, 5 medium, 1 low |

Works as a list, but adding a channel means copying an ID out of Discord by hand.

**What makes this page its own:** Each channel reads the way it does in Discord, with its ID one click from your clipboard.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Channels, laptop](../assets/existing/code_management_channels.webp)

**Phone**

![Existing: Channels, phone](../assets/existing/code_management_channels-phone.webp)

**Dialog: Create Channel**

![Existing: Channels, dialog: create channel](../assets/existing/code_management_channels.modal-create-channel.webp)

**Dialog: Delete Channel**

![Existing: Channels, dialog: delete channel](../assets/existing/code_management_channels.modal-delete.webp)

**Dialog: Edit Channel**

![Existing: Channels, dialog: edit channel](../assets/existing/code_management_channels.modal-edit.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Channels](../assets/proposed/management_channels.light.webp)

### Dark theme

![Proposed, dark: Channels](../assets/proposed/management_channels.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No channels yet | Tasks need a channel to be posted in. | Add channel |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Discord ID is typed with no guidance. | [`channel-page.tsx:324`](../../../src/features/channels/components/channel-page.tsx#L324) | One line: "In Discord, right-click the channel and choose Copy Channel ID." |
| 2 | Medium | Field errors appear as toasts. | [`channel-page.tsx:106`](../../../src/features/channels/components/channel-page.tsx#L106) | At the field. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | High | **Form labels are not associated with their inputs** (MGT-CHAN-01). The labels use `htmlFor="create-channel"`, `"add-channel"` and `"edit-channel"` (twice), but none of the `Input`s has an `id` ([`channel-page.tsx:305-335`](../../../src/features/channels/components/channel-page.tsx#L305), [`channel-page.tsx`](../../../src/features/channels/components/channel-page.tsx)). | Move both dialogs to `Form` + `FormField` + `FormLabel` + `FormControl` + `FormMessage`, which wires `id` and `aria-describedby` automatically. Use unique ids (`channel-name`, `channel-discord-id`). | The cited code is unchanged |
| 4 | Medium | **Validation only through toasts; no required markers** (MGT-CHAN-02). Empty fields trigger `toast.error("Name and Discord ID are required.")` ([`channel-page.tsx:105-107`](../../../src/features/channels/components/channel-page.tsx#L105), [`channel-page.tsx`](../../../src/features/channels/components/channel-page.tsx)). No field is marked required, and the Discord ID isn't checked to be numeric. | Use a zod schema `{ name: z.string().trim().min(1), discord_id: z.string().regex(/^\d{17,20}$/, "Discord IDs are 17–20 digits") }` with inline `FormMessage`, and add a `*` to both labels. | The cited code is unchanged |
| 5 | Medium | **"Discord ID" unexplained and editable although it is the record key** (MGT-CHAN-03). The field has only the placeholder "e.g. 1234567890" ([`channel-page.tsx:326-327`](../../../src/features/channels/components/channel-page.tsx#L326)). In Edit it looks editable, but the update URL is built from it ([`channels.api.ts:64-69`](../../../src/features/channels/api/channels.api.ts#L64)) and the submitted value is replaced (B1). | Add helper text: "Right-click the channel in Discord → Copy Channel ID (Developer Mode required)." In Edit, show the Discord ID read-only (`disabled` + copy button), or make it properly editable once B1 is fixed. | The cited code is unchanged |
| 6 | Medium | **API errors look like an empty list** (MGT-CHAN-04). Only `data` and `isLoading` are read from `useChannel` ([`channel-page.tsx:61-66`](../../../src/features/channels/components/channel-page.tsx#L61)). The shared table then shows "No data to display" ([`Table.tsx:303-307`](../../../src/components/dashboard/table/Table.tsx#L303)). | `if (isError) return <QueryErrorState onRetry={refetch} />` (the component exists in `src/components/ui/query-error-state.tsx`). For the empty state, use `StateDisplay` with a "Create Channel" action. | The cited code is unchanged |
| 7 | Medium | **No page heading or way back to Community Settings** (MGT-CHAN-05). The title is `CardTitle` (a `div`) ([`channel-page.tsx:198-200`](../../../src/features/channels/components/channel-page.tsx#L198)). There is no `h1`, no breadcrumb and no "Back to Community Settings" link, unlike the sub-hubs ([`page.tsx:30-36`](../../../src/app/%28dashboard%29/dashboard/management/community/page.tsx#L30)). | Render `<PageHeader title="Channels" description="Discord channels the bot can post to." action={<Button>Create Channel</Button>} />` above the table. Add a breadcrumb `Management › Community › Channels`. | The cited code is unchanged |
| 8 | Low | **Row actions are two full-width text buttons per row** (MGT-CHAN-06). Each row shows `Edit` (outline) and `Delete` (destructive) buttons ([`channel-page.tsx:171-188`](../../../src/features/channels/components/channel-page.tsx#L171)). The destructive variant is affected by [DS-06](../shared/buttons-and-colour.md). A red button on every row is visually loud. | Replace both with one `⋯` `DropdownMenu` (`aria-label="Actions for {name}"`) that contains Edit and a red "Delete…" item, as other admin tables do with `RowActionButton`. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 9 | High | **Editing a channel discards the Discord ID typed by the user** (MGT-CHAN-B1). `handleEditSubmit` sends `{...editForm, discord_id: editId }` ([`channel-page.tsx:140-141`](../../../src/features/channels/components/channel-page.tsx#L140)), where `editId` is the row's internal `id` ([`channel-page.tsx:128`](../../../src/features/channels/components/channel-page.tsx#L128)). `updateChannels` uses `data.discord_id` both as the URL key and in the body ([`channels.api.ts:64-69`](../../../src/features/channels/api/channels.api.ts#L64)). The edited Discord ID is always dropped. If the backend stores the body field, the channel's Discord ID is overwritten with the internal id. | Pass the row id separately, e.g. `updateChannels({ id: editId, data: editForm })` → `endpoints.channels.update(id)`. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 6 columns (Sl.no + 4 + Action) fit comfortably. |
| Tablet 768×1024 | Fits. The header button sits inline from `sm`. |
| Mobile 390×844 | Header stacks and "Create Channel" goes full width ([`channel-page.tsx:197-203`](../../../src/features/channels/components/channel-page.tsx#L197)), which is good. The table scrolls horizontally with no visible scrollbar ([DS-01](../shared/design-direction.md), [DS-14](../shared/tables.md)). Only the custom indicator bar hints at overflow ([`Table.tsx:289-301`](../../../src/components/dashboard/table/Table.tsx#L289)). The dialogs are `w-[95vw]` and stack their buttons, which is good. |

Recommended: below `md`, render each channel as a two-line row (name bold + Discord ID mono on line 1; "Created by X · date" muted on line 2) with the `⋯` menu on the right.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Sort buttons are icon-only with no name or `aria-sort` | [`Thead.tsx:44-52`](../../../src/components/dashboard/table/Thead.tsx#L44) | Medium | `aria-label="Sort by {Label}"`, `aria-sort` on `th` |
| Search input is placeholder-only | [`SearchBar.tsx:76-86`](../../../src/components/dashboard/table/SearchBar.tsx#L76) | Medium | `aria-label={placeholder}` |
| "Rows per page" text not linked to its Select | [`TableTop.tsx:109-117`](../../../src/components/dashboard/table/TableTop.tsx#L109) | Low | `aria-label="Rows per page"` on `SelectTrigger` |

## Modals and sheets

**Drawn above:** Add channel; Delete #comics?.

## Table, modal, sheet or page?

Paged **table**. Add and edit in a **dialog**: two fields.

## Data and images kept

Nothing is removed. Name, Discord ID, created and updated by and on; add, edit, delete.

## Field check

5 of the 8 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Created By; Created On; Create Channel.

## Components

- **Reuse as they are:** `Table`, `SearchBar`, `Dialog`, `ConfirmDialog`, `QueryErrorState`

[Back to the index](../README.md)
