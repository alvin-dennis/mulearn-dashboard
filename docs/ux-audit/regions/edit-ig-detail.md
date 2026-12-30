# Edit interest group

| | |
|---|---|
| **Route** | `/dashboard/edit-ig/[id]` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 2 high, 5 medium, 5 low |

A 1,017-line form in one scroll, next to a very large title.

**What makes this page its own:** You edit on the left and see the learner's page on the right, so nothing goes live as a surprise.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Edit interest group, laptop](../assets/existing/code_regions_edit-ig-detail.webp)

**Phone**

![Existing: Edit interest group, phone](../assets/existing/code_regions_edit-ig-detail-phone.webp)

**Dialog: Edit Interest Group**

![Existing: Edit interest group, dialog: edit interest group](../assets/existing/code_regions_edit-ig-detail.modal-edit-interest-group.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Edit interest group](../assets/proposed/regions_edit-ig-detail.light.webp)

### Dark theme

![Proposed, dark: Edit interest group](../assets/proposed/regions_edit-ig-detail.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | The title is `text-6xl` and pushes the form down. | [`ig-detail.tsx:194`](../../../src/features/manage-ig/components/ig-detail.tsx#L194) | `PageHeader`. |
| 2 | High | One long form with one Save at the end. | [`edit-interest-group-form.tsx:326`](../../../src/features/manage-ig/components/edit-interest-group-form.tsx#L326) | Four tabs, each with its own Save. |
| 3 | Medium | "Managed by admins" fields look editable until read. | [`ig-form-dialog.tsx:518`](../../../src/features/manage-ig/components/ig-form-dialog.tsx#L518) | Show as plain text with a lock. |
| 4 | Low | Office hours is free text. | [`edit-interest-group-form.tsx:445`](../../../src/features/manage-ig/components/edit-interest-group-form.tsx#L445) | Keep the field; show the format under it. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | Medium | **Status indicator always shows a pulsing green dot** (EDIT-IG-D-01). The status pill always renders `bg-success animate-pulse` with a green glow (ig-detail.tsx:202), whatever `group.status` is ("inactive", "requested", "rejected" all get the same green live dot). Only the text label changes (:206). | Use the same status-to-class map as `ManageIGTable` (manage-ig-table.tsx:98-104) as a `Badge`. Animate only for "active", and respect reduced motion ([DS-02](../shared/design-direction.md)). | From the second audit |
| 6 | Medium | **An editor can't see which sections are empty** (EDIT-IG-D-02). Each section renders only if it has data (ig-detail.tsx:224, :242, …). The empty fallback appears only when *all* fields are empty, and it uses learner copy: "This interest group is brand new… Check back soon!" (:396-408). | In the manage view, render every section. For empty ones show a muted placeholder card ("No prerequisites yet") with an "Add" button that opens the edit dialog on the matching step. Add a completeness meter ("6 of 9 sections filled") under the hero. | From the second audit |
| 7 | Medium | **Error and not-found states are ad-hoc and have no retry** (EDIT-IG-D-05). A custom red box with an h3 "Server Error" / "Interest Group Not Found" (ig-detail.tsx:80-101). No retry, no h1, and the page uses `mx-auto max-w-4xl px-4 py-8`, which differs from the main layout. | `StateDisplay variant="error"` with a "Try again" button (`refetch`) and a link back to `/dashboard/edit-ig`. Use `variant="not-found"` for 404. | From the second audit |
| 8 | Medium | **Edit dialog: field captions are `<p>` tags, and the list rows have only placeholders** (EDIT-IG-D-06). Core fields show a visible caption, but as a `<p>` that isn't linked to the input (e.g. "Name *", ig-form-dialog.tsx:500-510). The same goes for the "Leads" and "Mentors" pickers (:858-875), which all have the same placeholder "Search users by muid…". The repeating list editors have no caption at all and rely on the placeholder: blog title and URL (:706, :720), people name, designation and handle (:793-822). The partner fields "Partner name *", "Website URL *" (:922-970) sit in a block that is currently commented out. | Change the `<p>` captions to `<Label htmlFor>` (or `FormLabel`) and pass `id`/`aria-labelledby` into `MuidSearchInput`. For repeating rows, use a compact header row or `aria-label="Blog {n} title"`. | From the second audit |
| 9 | Low | **Decorative hero dominates the page** (EDIT-IG-D-03). Gradient hero, `rounded-[2rem]`, `shadow-xl shadow-primary/10`, two `blur-3xl` blobs, `backdrop-blur-md` pills that scale on hover, and an h1 up to `text-6xl` (ig-detail.tsx:132-217). | Use a flat `PageHeader`-style header: icon, name (`text-3xl`), category and code chips, status badge, member count, and Edit on the right. Keep the cover image as a small banner if one is set. | From the second audit |
| 10 | Low | **The Edit button is the only action and loses its label on mobile** (EDIT-IG-D-04). Edit is absolutely positioned top-right inside the hero. On mobile it shows only a pencil (`hidden sm:block` on the label, ig-detail.tsx:143-152). It does have `aria-label` (:148). It overlaps the hero, where long chips wrap. | Put Edit in normal flow in the header row. Keep the text label at every width; it is the page's primary action. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 11 | Low | **"Back to Interest Groups" goes to the browser's previous page** (EDIT-IG-D-B1). `router.back()` (ig-detail.tsx:123, and :84 in the error view) leaves the app or goes to whatever page came before. Use `<Link href="/dashboard/edit-ig">`. | Goes to `/dashboard/edit-ig`. | From the second audit |
| 12 | Low | **Office-hours sessions matched by name from only the first 100 sessions** (EDIT-IG-D-B2). `useOfficeHoursList({ pageIndex: 1, perPage: 100 })`, then a client-side filter on `session.interest_groups?.includes(group?.name)` (ig-detail.tsx:57-63). Sessions past 100 never appear, and a renamed IG loses all its sessions. Filter server-side by IG id. | The IG's sessions are listed. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 8/4 grid with a sticky sidebar (`lg:sticky lg:top-8`). The hero is very tall (EDIT-IG-D-03). |
| Tablet 768×1024 | Single column (grid starts at `lg`). The sidebar's Quick Links drops below all content, so "Access Resources" may be far down. |
| Mobile 390×844 | The page adds `px-5` and then `px-2` on columns (ig-detail.tsx:119, :222) inside the dashboard padding, so the inset is doubled. The Edit button shows only an icon (EDIT-IG-D-04). The edit dialog goes full-screen `h-[100dvh]` with a mobile stepper (ig-form-dialog.tsx:430, :480), which is good. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| `animate-pulse`, `hover:scale-105`, `active:scale-95` without reduced-motion handling | ig-detail.tsx:185, 200, 202 | Low | `motion-safe:` prefixes ([DS-02](../shared/design-direction.md)) |
| White text on `bg-primary/90` with a 30% cover image behind it; contrast depends on the image | ig-detail.tsx:132-141 | Medium | Solid overlay, or drop the image behind the text |
| Back is a ghost `Button` with `aria-label` that repeats its own visible text | ig-detail.tsx:125 | Low | Remove the redundant `aria-label` |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Impact project form | Title, description, team, image, links | Same fields in a sheet |
| Delete impact project | Confirm | Name the project |

**Drawn above:** Edit impact project; New Partner; Discard changes?.

## Table, modal, sheet or page?

Page with **tabs** (Basics, Content, People, Partners, Projects). An impact project or partner is edited in a **sheet**.

## Data and images kept

Nothing is removed. Cover image, icon image, name, code, category, description, resource link, office hours, prerequisites, career opportunities, top blogs, people to follow with designation and socials, leads, mentors, think tank, community partners with logo and links, impact projects with image, team and links.

## Field check

40 of the 47 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Interest Group Details; Go back; Read Article; Next; Review your interest group; Step; Resource URL.

## Components

- **Reuse as they are:** `Tabs`, `Form`, `LinkListInput`, `TagInput`, `MuidSearchInput`, `ImageUpload`, `Sheet`, `ConfirmDialog`

[Back to the index](../README.md)
