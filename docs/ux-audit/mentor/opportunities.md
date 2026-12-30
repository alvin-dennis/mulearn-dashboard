# Opportunities

| | |
|---|---|
| **Route** | `/dashboard/mentor/opportunities` |
| **Score today** | 3/10 |
| **How it was checked** | browser: mentor (requests refused), create dialog, then compared with the second audit you supplied |
| **Findings** | 1 critical, 4 high, 6 medium, 2 low |

Opens with a stack of red messages over an empty state that says all is well.

**What makes this page its own:** Each opportunity shows its window of time, so you close the old ones before learners apply to them.

## Existing UI

**Page**

![Existing: Opportunities, page](../assets/existing/mentor_mentor_opportunities.webp)

**New**

![Existing: Opportunities, new](../assets/existing/mentor_mentor_opportunities.modal1.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Opportunities](../assets/proposed/mentor_opportunities.light.webp)

### Dark theme

![Proposed, dark: Opportunities](../assets/proposed/mentor_opportunities.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | Nothing posted yet | Share a challenge, gig or programme with your mentees. | New Opportunity |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Critical | "Failed to load…" messages stack on load, one per request. | Seen; [`opportunities-page.tsx`](../../../src/features/mentor/opportunities/components/opportunities-page.tsx) | One message in the page. |
| 2 | High | The form says "No linked IGs — link one from your profile" inside a disabled select. | Seen | Say it before the form, with a link. |
| 3 | Medium | Status shows "DRAFT" in capitals as a locked field. | Seen | A sentence: "Saved as a draft until you publish." |
| 4 | Medium | "All" is last and selected first. | Seen | Put All first. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | High | **Access errors shown as four stacked toasts plus a "nothing here" illustration** (MENT-OPP-01). Each tab's query has its own `toast.error` effect ([`opportunities-page.tsx:282-304`](../../../src/features/mentor/opportunities/components/opportunities-page.tsx#L282)). All four run on mount, so the user gets "Failed to load opportunities.", "…closed…", "…archived…", "…published…" stacked over the XP bar and avatar. The body shows `<StateDisplay variant="no-results">` with "Nothing here. Yet. Curiosity doesn't always find answers on the first try. Try a different path and keep exploring." (`:94-95`). The real cause, an unapproved mentor (403), is never stated. | Gate the page with the shared mentor locked panel ([Mentor home and application](../mentor/home.md)) and don't fire queries while unapproved. For real errors, show one in-page `QueryErrorState` with Retry, not toasts. | The cited code is unchanged |
| 6 | High | **"New Opportunity" stays active; blockers hidden in dropdown placeholders** (MENT-OPP-03). The CTA is always enabled ([`opportunities-page.tsx:331-334`](../../../src/features/mentor/opportunities/components/opportunities-page.tsx#L331)). The dialog opens a 10-field form. The only hint that it can't work is the Interest Group select placeholder "No linked IGs — link one from your profile" ([`opportunity-form-dialog.tsx:303`](../../../src/features/mentor/opportunities/components/opportunity-form-dialog.tsx#L303)). That is also wrong: the profile can't link IGs before approval. | Disable the CTA with the `MentorAccessNotice` reason while unapproved. Show a banner at the top of the dialog when the mentor has no IG scope. | The cited code is unchanged |
| 7 | High | **Tablet: the New Opportunity button is cut off** (MENT-OPP-07). Header layout switches to a row at `sm` (≥640px) ([`opportunities-page.tsx:309-312`](../../../src/features/mentor/opportunities/components/opportunities-page.tsx#L309)). With the 240px sidebar still visible ([DS-16](../shared/app-shell.md)), the 256px search plus the CTA overflow, and the button is cut at the right edge ("+ Ne…"). | Switch to the row layout at `lg`, or let the search shrink (`min-w-0 flex-1`) and wrap the CTA below. Fixing [DS-16](../shared/app-shell.md) also helps. | The cited code is unchanged |
| 8 | Medium | **Orphan page: no navigation entry, and not covered by the lock rule** (MENT-OPP-02). `NAV_ITEMS` has no `mentor-opportunities` entry ([`nav-config.ts:381-409`](../../../src/lib/nav-config.ts#L381)), no Home card links here, and no tour step references it. The Mentoring sidebar group shows Sessions, Task Requests and Mentees only. | Add an "Opportunities" row to the Mentoring group (gated like its siblings), or fold it into the mentor workspace as a tab. Fix the route `description`. | File changed since; recheck when you fix it |
| 9 | Medium | **Organization dropdown lists every company on the platform** (MENT-OPP-04). The "Organization" select is filled from `useCompanies()` ([`opportunity-form-dialog.tsx:149,`](../../../src/features/mentor/opportunities/components/opportunity-form-dialog.tsx#L149)) and showed every company on the dev backend (nine names, including other test companies) to an unverified IG mentor with no company affiliation. | Limit the list to the mentor's own company scopes, or hide the field for IG/freelance mentors. Confirm the backend enforces the same rule. | The cited code is unchanged |
| 10 | Medium | **Tabs: no Draft tab, default tab is last, counts are per page** (MENT-OPP-05). New opportunities are created as `DRAFT`, but the tabs are Published · Closed · Archived · All, with "All" as the default even though it is the last tab ([`opportunities-page.tsx:338-351`](../../../src/features/mentor/opportunities/components/opportunities-page.tsx#L338)). The Published badge counts `published.data.length` (at most 10, the current page), not the total (`:342-346`). | Tabs: All (default, first) · Drafts · Published · Closed · Archived, with server totals. Use one query filtered by the active tab instead of four parallel queries. | The cited code is unchanged |
| 11 | Low | **Raw enum labels and a trash icon for "Archive"** (MENT-OPP-06). The dialog shows a read-only "Status: DRAFT" field, and table badges render `o.status` / `o.type` verbatim ([`opportunities-page.tsx:120-126`](../../../src/features/mentor/opportunities/components/opportunities-page.tsx#L120)). The archive action uses a `Trash2` icon in destructive red, labelled "Archive" (`:192-205`). | Map enums to sentence-case labels ("Draft", "Published"). Use the `Archive` lucide icon in a neutral colour. Drop the read-only Status field from the create form (say "Saved as draft" in the footer). | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 12 | Medium | **Search fires four requests per keystroke with no debounce** (MENT-OPP-B1). 20 requests to `/mentor/opportunities/` (5 keystrokes × 4 tab queries). `onChange` sets `search` directly and all four `useOpportunities` calls depend on it ([`opportunities-page.tsx:238-275,`](../../../src/features/mentor/opportunities/components/opportunities-page.tsx#L238)).. | One request after typing pauses. | The cited code is unchanged |
| 13 | Low | **Archived opportunities still show Edit and Archive** (MENT-OPP-B2). Edit and Archive buttons render for every status ([`opportunities-page.tsx:178-205`](../../../src/features/mentor/opportunities/components/opportunities-page.tsx#L178)). Archiving an archived item is a no-op or an error. | A Restore action (or none). | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Layout fine; toasts stack over the XP bar/avatar. |
| Tablet 768×1024 | CTA cut off (MENT-OPP-07). |
| Mobile 390×844 | Header stacks; search and CTA share a row, so the search placeholder is truncated to "Search opport". The toast covers the logo/menu. |

The table (when filled) has 4 columns + 3 icon actions, so it needs a card layout on mobile ([DS-14](../shared/tables.md)).

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Search input placeholder-only | Results JSON `unlabeled: input[search]` | Medium | Label / `aria-label` |
| Toast close buttons 19–20px | Results JSON `small: Close toast 20x20` | Low | ≥24px target (global Sonner config) |
| Error conveyed only by transient toasts, not in the page | MENT-OPP-01 | Medium | In-page error region with `role="alert"` |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| New Opportunity | Ten fields in a dialog | Sheet: What, Who, When |

**Drawn above:** New Opportunity.

## Table, modal, sheet or page?

Paged **table**. New Opportunity is a **sheet**: ten fields. Publish, close and archive are row actions.

## Data and images kept

Nothing is removed. Published, Closed, Archived, All; title, type, status, ends at; form: title, description, group, organisation, type, status, eligibility, link, start, end.

## Field check

23 of the 23 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `Tabs`, `Table`, `Sheet`, `Form`, `Badge`, `QueryErrorState`
- **New shared component:** `AccessNotice` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
