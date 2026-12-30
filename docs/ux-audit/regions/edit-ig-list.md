# Interest groups I lead

| | |
|---|---|
| **Route** | `/dashboard/edit-ig` |
| **Score today** | 4/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 6 medium, 1 low |

Copies the learner's Discover page, so a lead cannot see that this one is for editing.

**What makes this page its own:** The same tiles learners see, with one difference: yours can be edited.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Interest groups I lead, laptop](../assets/existing/code_regions_edit-ig-list.webp)

**Phone**

![Existing: Interest groups I lead, phone](../assets/existing/code_regions_edit-ig-list-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Interest groups I lead](../assets/proposed/regions_edit-ig-list.light.webp)

### Dark theme

![Proposed, dark: Interest groups I lead](../assets/proposed/regions_edit-ig-list.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No groups | You don't lead a group yet | An admin can make you an IG Lead. | Browse interest groups |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Titled "Discover Interest Groups", like the public page. | [`ig-client.tsx:22`](../../../src/features/manage-ig/components/ig-client.tsx#L22). Also in the second audit (EDIT-IG-01) | "Interest groups you lead". |
| 2 | Medium | Cards lead with a gradient and View, not with Edit. | [`ig-card.tsx`](../../../src/features/manage-ig/components/ig-card.tsx) | An Edit button. |
| 3 | Medium | With one group, the list is a needless step. | [`ig-grid.tsx:34`](../../../src/features/manage-ig/components/ig-grid.tsx#L34) | Open the only group directly. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **IG Leads see every group, not the ones they lead** (EDIT-IG-02). The list comes from the learner hook `useInterestGroupsList()` (ig-client.tsx:4, :8) with no filter by the user's `"{code} IGLead"` roles. Every card links to its edit page (ig-card.tsx:18). | For non-Admins, show "Your groups" first (match `group.code` against roles ending in `" IGLead"`) and put the rest under a collapsed "All groups" section, or hide them. Show a "Lead" badge on cards the user can edit. | Needs checking |
| 5 | Medium | **An error shows the error banner and "no results" at the same time** (EDIT-IG-03). When `error` is set, `groups` falls back to `[]` (ig-client.tsx:10). The ad-hoc red box renders (ig-client.tsx:32-41), and `InterestGroupsGrid` still renders `StateDisplay variant="no-results"` with "Check back later for new groups" (ig-grid.tsx:43-50). There is no retry. | If `error`, render only `<InlineErrorFallback onRetry={refetch} />` and skip the grid. | From the second audit |
| 6 | Medium | **Cards hide the information an editor needs, and the affordance appears only on hover** (EDIT-IG-04). Each card shows category, code, name and member count (ig-card.tsx:22-43). There is no status (active/inactive), no leads, and no last-updated date. The only cue that the card is clickable ("View Group →") is `opacity-0 … group-hover:opacity-100` (ig-card.tsx:53). It never shows on touch or keyboard focus, because there is no `group-focus-visible` class. | Add a status chip and a "Leads: n" line. Always show a "Manage →" cue, or add `group-focus-visible:opacity-100` plus permanent display below `md`. A compact list or table (as in `ManageIGTable`) would suit editors better than marketing cards. | From the second audit |
| 7 | Medium | **Two "Interest Groups" management screens with different designs** (EDIT-IG-05). Admins also have `/dashboard/management/manage-interest-groups`, which uses `ManageIGTable`: h1 "Interest Groups", a table with status, an active toggle, edit and delete, and CSV export (manage-ig-table.tsx:203-295). This page is a separate card grid with no such controls, but its sidebar label is the same "Interest Groups". | Make `/dashboard/edit-ig` the IG-Lead-scoped view, titled "My Interest Groups" and showing only the user's groups, and send Admins to the management table. Alternatively, reuse `ManageIGTable` here with the create and delete actions hidden for leads. | From the second audit |
| 8 | Low | **Decorative gradient icon chip and oversized heading** (EDIT-IG-06). A `bg-linear-to-br from-primary/20 to-primary/10` Sparkles chip (ig-client.tsx:17-19) and an h1 at `md:text-4xl font-black` (ig-client.tsx:21). | Use `PageHeader` with no icon chip. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 4-column card grid (`lg:grid-cols-4`, ig-grid.tsx:54). Fine. |
| Tablet 768×1024 | 2 columns (`sm:grid-cols-2`). Fine. |
| Mobile 390×844 | 1 column. The h1 scales `text-2xl` and the intro is `text-base`, which is fine. The hover-only "View Group" cue never appears (EDIT-IG-04). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Heading skip: h1 → h3 card titles; the error box also uses h3 | ig-card.tsx:41, ig-client.tsx:34 | Low | h2 for card titles, or no heading |
| Card link's accessible name is all of its text concatenated (category, code, name, members, "View Group") | ig-card.tsx:17-56 | Low | `aria-label={\`Manage ${group.name}\`}` on the Link |
| Search has `aria-label="Search"` (SearchInput.tsx:26), which is OK but generic | This page | Low | "Search interest groups" |

## Table, modal, sheet or page?

**Cards** of the groups this person can edit. No dialog.

## Data and images kept

Nothing is removed. Search, group cards.

## Field check

3 of the 6 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Discover Interest Groups; Clear search.

## Components

- **Reuse as they are:** `PageHeader`, `Card`, `Badge`, `Button`, `QueryErrorState`, `StateDisplay`

[Back to the index](../README.md)
