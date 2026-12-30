# Manage weekly twitches

| | |
|---|---|
| **Route** | `/dashboard/management/weekly-twitches` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 2 high, 5 medium, 6 low |

Well-built tabs over three programmes. Wording and failures need work.

**What makes this page its own:** Four programmes, each with its own fields: hosts plan by looking at the posters learners will see.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Manage weekly twitches, laptop](../assets/existing/code_management_weekly-twitches.webp)

**Phone**

![Existing: Manage weekly twitches, phone](../assets/existing/code_management_weekly-twitches-phone.webp)

**Tab: grab your superpowers**

![Existing: Manage weekly twitches, tab: grab your superpowers](../assets/existing/code_management_weekly-twitches.tab-grab-your-superpowers.webp)

**Tab: inspiration station radio**

![Existing: Manage weekly twitches, tab: inspiration station radio](../assets/existing/code_management_weekly-twitches.tab-inspiration-station-radio.webp)

**Tab: salt mango tree**

![Existing: Manage weekly twitches, tab: salt mango tree](../assets/existing/code_management_weekly-twitches.tab-salt-mango-tree.webp)

**Dialog: Add Salt Mango Tree**

![Existing: Manage weekly twitches, dialog: add salt mango tree](../assets/existing/code_management_weekly-twitches.modal-add-episode.webp)

**Dialog: Add Office Hours Session**

![Existing: Manage weekly twitches, dialog: add office hours session](../assets/existing/code_management_weekly-twitches.modal-add-session.webp)

**Dialog: Delete Office Hours Session?**

![Existing: Manage weekly twitches, dialog: delete office hours session?](../assets/existing/code_management_weekly-twitches.modal-delete.webp)

**Dialog: Edit Office Hours Session**

![Existing: Manage weekly twitches, dialog: edit office hours session](../assets/existing/code_management_weekly-twitches.modal-edit.webp)

**Dialog: Session details**

![Existing: Manage weekly twitches, dialog: session details](../assets/existing/code_management_weekly-twitches.modal-view.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Manage weekly twitches](../assets/proposed/management_weekly-twitches.light.webp)

### Dark theme

![Proposed, dark: Manage weekly twitches](../assets/proposed/management_weekly-twitches.dark.webp)

Only Office Hours has a poster in the API, so the other programmes keep a table instead of invented artwork.

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No sessions planned | Add the next guest. | New session |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | No error state on any tab. | [`office-hours-tab.tsx`](../../../src/features/weekly-twitches/components/office-hours-tab.tsx) | `QueryErrorState`. |
| 2 | Medium | Delete says "soft-deleted". | [`campus-content-tab.tsx:292`](../../../src/features/weekly-twitches/components/campus-content-tab.tsx#L292) | "Members won't see it any more." |
| 3 | Low | Date and Time are separate columns. | [`gys-tab.tsx`](../../../src/features/weekly-twitches/components/gys-tab.tsx) | One When cell. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **Form field labels are `<p>` elements, not associated `<label>`s** (MGT-WT-01). Every field caption in all three forms is `<p className="text-sm font-medium">Title *</p>` placed above an `<Input>` with no `id`/`htmlFor`/`aria-labelledby`. Examples: [`office-hours-form.tsx:135-141`](../../../src/features/weekly-twitches/components/office-hours-form.tsx#L135) (and 150, 166, 184, 200, 217, 234, 248), [`campus-content-form.tsx:124,139,155,185,201,218,235`](../../../src/features/weekly-twitches/components/campus-content-form.tsx#L124), [`gys-form.tsx:117,132,148,165,194,210,227,244`](../../../src/features/weekly-twitches/components/gys-form.tsx#L117). The inline errors aren't linked with `aria-describedby` or `aria-invalid` either. | Switch to the shadcn `Form`/`FormField`/`FormLabel`/`FormControl`/`FormMessage` pattern, or at least `<Label htmlFor="oh-title">` + `id="oh-title"`, `aria-invalid={!!errors.title}` and `aria-describedby="oh-title-error"`. Mark required fields with `aria-required`. `app-version-item.tsx` is a working in-repo model. | The cited code is unchanged |
| 5 | Medium | **Load errors render as "No data to display"** (MGT-WT-02). Each tab only reads `{ data, isLoading }` ([`office-hours-tab.tsx:58`](../../../src/features/weekly-twitches/components/office-hours-tab.tsx#L58), [`campus-content-tab.tsx:85`](../../../src/features/weekly-twitches/components/campus-content-tab.tsx#L85), same in `gys-tab.tsx`). On error, `rows = []` and `Table` shows its generic "No data to display". There is no `StateDisplay`, no retry, and no filter-aware empty message. The learner-side cards in the same feature handle error, empty and filtered states properly ([`office-hours-cards.tsx:105-133`](../../../src/features/weekly-twitches/components/office-hours-cards.tsx#L105)). See [DS-11](../shared/states.md). | Read `isError, refetch` and render `<SectionErrorFallback onRetry={refetch} />`. For empty results with filters, render `StateDisplay variant="no-results"` with a "Clear filters" action, as `OfficeHoursCards` already does. | The cited code is unchanged |
| 6 | Medium | **Sort control is an unlabelled icon button with no current-sort indication** (MGT-WT-03). The Date and Time columns are `isSortable` ([`office-hours-tab.tsx:31-43`](../../../src/features/weekly-twitches/components/office-hours-tab.tsx#L31)). The shared `THead` renders a ghost `Button` containing only `<ArrowUpDown className="size-3" />`, with no `aria-label`, no `aria-sort` on the `<th>`, and the same icon whatever the state ([`Thead.tsx:43-51`](../../../src/components/dashboard/table/Thead.tsx#L43)). Clicking toggles `date` ↔ `-date` ([`office-hours-tab.tsx:93-96`](../../../src/features/weekly-twitches/components/office-hours-tab.tsx#L93)). | In `THead`, accept `sortBy` and render `ArrowUp`/`ArrowDown`/`ArrowUpDown` to match. Add `aria-label={`Sort by ${Label}`}` on the button and `aria-sort="ascending\|descending\|none"` on the `<th>`. The fix lands once and benefits every table. | The cited code is unchanged |
| 7 | Medium | **Status chips reuse other features' classes; "Completed" styled as "Cancelled"** (MGT-WT-04). `STATUS_COLORS = { upcoming: "app-status-applied", ongoing: "app-status-accepted", completed: "ig-status-cancelled" }` ([`office-hours-tab.tsx:25-29`](../../../src/features/weekly-twitches/components/office-hours-tab.tsx#L25), duplicated in [`campus-content-tab.tsx:30-34`](../../../src/features/weekly-twitches/components/campus-content-tab.tsx#L30) and [`gys-tab.tsx:24-28`](../../../src/features/weekly-twitches/components/gys-tab.tsx#L24)). "Ongoing" uses `--success` text on a 14% tint, which fails contrast ([DS-05](../shared/buttons-and-colour.md)). Unknown statuses get no class at all (`?? ""`). | Define `.wt-status-upcoming\|ongoing\|completed` (or a shared `StatusChip` with `tone="info\|success\|neutral"`) using AA-safe text tokens. Keep the map in one place in `lib/`. | The cited code is unchanged |
| 8 | Medium | **Tab bar likely overflows between 640 px and ~1024 px** (MGT-WT-05). At `sm` (≥640 px) the mobile `Select` is hidden and a `TabsList` with `sm:flex`, `w-auto` and no wrap or overflow handling appears ([`weekly-twitches-view.tsx:43,66`](../../../src/features/weekly-twitches/components/weekly-twitches-view.tsx#L43)). The four labels, including "Inspiration Station Radio" and "Grab Your Superpowers", need about 650 px. Once the sidebar is shown, the content column at 768–1024 px is likely narrower than that. | Move the breakpoint to `lg` (`lg:hidden` for the Select, `hidden lg:flex` for the tabs), or add `overflow-x-auto` to the `TabsList`. Also shorten the tab labels to "Office Hours · Salt Mango Tree · Inspiration Station · Superpowers". | The cited code is unchanged |
| 9 | Low | **No way to add a poster, so learner cards fall back to a placeholder** (MGT-WT-06). The poster upload is commented out "due to backend conflict" ([`office-hours-form.tsx:59,109,112,271-282`](../../../src/features/weekly-twitches/components/office-hours-form.tsx#L59)). The learner view still renders `poster_thumbnail` ([`office-hours-cards.tsx:145`](../../../src/features/weekly-twitches/components/office-hours-cards.tsx#L145)), and there is a dead `_posterFile` state. | Until the backend is fixed, show a muted note in the form: "Poster upload is temporarily unavailable." Remove the unused state. | The cited code is unchanged |
| 10 | Low | **Inconsistent toolbars and action names across tabs** (MGT-WT-07). Campus-content tabs wrap the filters and the button full width on mobile ([`campus-content-tab.tsx:156-185`](../../../src/features/weekly-twitches/components/campus-content-tab.tsx#L156)). Office Hours and GYS put a fixed `w-[140px]` Select and the button on one non-wrapping row ([`office-hours-tab.tsx:136-152`](../../../src/features/weekly-twitches/components/office-hours-tab.tsx#L136), [`gys-tab.tsx:127-143`](../../../src/features/weekly-twitches/components/gys-tab.tsx#L127)). The buttons read "Add Session" vs "Add Episode". The search placeholder is the only label ([DS-15](../shared/forms.md)). | Use the campus-content toolbar classes in all tabs. Name the button after the tab ("Add Office Hours session", "Add Salt Mango Tree episode"). | The cited code is unchanged |
| 11 | Low | **Mobile content switcher has no accessible name** (MGT-WT-08). The `<SelectTrigger>` that replaces the tabs on mobile has no `aria-label` ([`weekly-twitches-view.tsx:44-58`](../../../src/features/weekly-twitches/components/weekly-twitches-view.tsx#L44)). It sits outside `<Tabs>`, so the hidden `TabsList` still provides `aria-labelledby` targets that are `display:none`. | Add `aria-label="Content type"` to the trigger. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 12 | Low | **Failed delete/save leaves an unhandled promise rejection** (MGT-WT-B1). The hook's `onError` toasts correctly, but `handleDelete` awaits `remove.mutateAsync` without `try/catch` ([`office-hours-tab.tsx:116-120`](../../../src/features/weekly-twitches/components/office-hours-tab.tsx#L116), [`campus-content-tab.tsx:134-138`](../../../src/features/weekly-twitches/components/campus-content-tab.tsx#L134), [`gys-tab.tsx:107-111`](../../../src/features/weekly-twitches/components/gys-tab.tsx#L107)). The rejection escapes `ConfirmDialog`'s `onClick`. The form `onSubmit`s do the same with `create/update.mutateAsync` ([`office-hours-form.tsx:104-115`](../../../src/features/weekly-twitches/components/office-hours-form.tsx#L104), [`campus-content-form.tsx:100-102`](../../../src/features/weekly-twitches/components/campus-content-form.tsx#L100), [`gys-form.tsx:92-94`](../../../src/features/weekly-twitches/components/gys-form.tsx#L92)). The UI recovers (pending clears), but error monitoring and the Next dev overlay report an uncaught error. - Fix: `try { await …mutateAsync(…); close() } catch { /* toast shown by hook */ }`, or use `mutate(…, { onSuccess: close })`. | An error toast, the dialog stays open, and no uncaught error. | The cited code is unchanged |
| 13 | Low | **Edit form re-`reset()`s when the interest-group list arrives** (MGT-WT-B2). The effect depends on `igList` and calls `reset({...initialData})` again when it changes ([`office-hours-form.tsx:80-102`](../../../src/features/weekly-twitches/components/office-hours-form.tsx#L80)), which wipes anything typed. Before the list loads, `selectedIds` is empty, so the IG field briefly appears blank. - Fix: Reset once per open, and set only `interest_groups` via `setValue` when `igList` resolves. | Edits are kept, and the IG selection fills in when the list loads. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | The tables have 8 columns (Sl.no + 6 data + Action), which fit. The toolbar is fine. |
| Tablet 768×1024 | The tab bar probably overflows (MGT-WT-05). The tables scroll horizontally. `Table` draws its own scroll thumb ([`Table.tsx:82-108`](../../../src/components/dashboard/table/Table.tsx#L82)), which partly offsets [DS-01](../shared/design-direction.md). |
| Mobile 390×844 | The tabs become a full-width Select (good). The tables have no card layout and need sideways scrolling across ~8 columns, with the Action column last and off-screen ([DS-14](../shared/tables.md)). The create/edit/view dialogs go full-screen (`h-[100dvh] w-screen`) with a scrolling form body, which is good. The icon action buttons are `size="icon"` ([DS-09](../shared/forms.md)). |

Recommended: under `md`, render each row as a card with title + status chip, date · time, and a `⋯` DropdownMenu (`aria-label="Actions for {title}"`) holding View, Edit and Delete.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Row action buttons say "View"/"Edit"/"Delete" without the row name, so lists repeat identical names | [`office-hours-tab.tsx:196-229`](../../../src/features/weekly-twitches/components/office-hours-tab.tsx#L196) | Low | `aria-label={`Edit ${row.title}`}` |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Add / Edit session, performer or topic | Forms in dialogs | Sheets, same fields |

**Drawn above:** New Office Hours Session; New Salt Mango Tree episode; Delete Office Hours Session?.

## Table, modal, sheet or page?

Programme **tabs**. Office Hours is **poster cards** since it has posters; the other three are paged **tables**. Create and edit in a **sheet**.

## Data and images kept

Nothing is removed. Office Hours (title, performer, designation, date, time, interest groups, poster, description, meeting link, status); Salt Mango Tree and Inspiration Station Radio (topic, campus, zone, date, time, description, streaming link, status); Grab Your Superpowers (title, performer, designation, campus, date, time, description, meeting link, status); search, status, zone, sort; create, view, edit, delete.

## Field check

28 of the 31 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Weekly Twitches — Manage; All statuses; All zones.

## Components

- **Reuse as they are:** `Tabs`, `Table`, `Badge`, `Sheet`, `ImageUpload`, `ConfirmDialog`, `QueryErrorState`
- **New shared component:** `ProgramTabs` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
