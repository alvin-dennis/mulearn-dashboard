# Collaboration invites

| | |
|---|---|
| **Route** | `/dashboard/collaborations/incoming` |
| **Score today** | 7/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 5 medium, 4 low |

Plain explanations and well-named sections. Small consistency fixes.

**What makes this page its own:** Companies write you a letter; you answer it on the same card.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Collaboration invites, laptop](../assets/existing/code_campus_collaboration-invites.webp)

**Phone**

![Existing: Collaboration invites, phone](../assets/existing/code_campus_collaboration-invites-phone.webp)

**Dialog: Decline this invitation?**

![Existing: Collaboration invites, dialog: decline this invitation?](../assets/existing/code_campus_collaboration-invites.modal-decline.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Collaboration invites](../assets/proposed/campus_collaboration-invites.light.webp)

### Dark theme

![Proposed, dark: Collaboration invites](../assets/proposed/campus_collaboration-invites.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No invites | No invitations waiting for you | Companies can invite you directly. Open posts are below. | none |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | The title is larger than on other pages and has its own icon. | [`incoming-collaborations-client.tsx:85`](../../../src/features/company-jobs/components/collaborations/incoming-collaborations-client.tsx#L85) | `PageHeader`. |
| 2 | Medium | Claiming an open post tells the company at once. | [`incoming-collaborations-client.tsx:161`](../../../src/features/company-jobs/components/collaborations/incoming-collaborations-client.tsx#L161) | Say so on the button's confirm step. |
| 3 | Low | The empty text has no picture or next step. | [`incoming-collaborations-client.tsx:112`](../../../src/features/company-jobs/components/collaborations/incoming-collaborations-client.tsx#L112) | `StateDisplay`. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **Leads can't read the full invite or see who it's for before accepting** (COLLAB-IN-01). `PostCard` shows company · type · date, the title, and the description with `line-clamp-3` (:37-46). There is no "View details" option, so the rest of the description can't be read. The card ignores `target_type`/`target_org_id` (jobs.types.ts:741-742), so a user who leads a campus *and* an IG can't tell which one the invite is addressed to. `company_logo` and `event_id` are also unused. | Add a "For: <Campus/IG name>" chip to each card and a "Details" button that opens a `Sheet`/`Dialog` with the full description, company logo and name, linked event, and Accept/Decline in its footer. Alternatively, make the clamp expandable ("Show more"). | From the second audit |
| 5 | Medium | **Accept commits in one click, with no confirmation and no undo** (COLLAB-IN-02). Accept calls `respond.mutate({ accept: true })` directly (:126-128) and the company is notified straight away (toast, use-company-collaborations.ts:104). Decline, the less binding action, gets a dialog (:192-243). Accept and Decline sit side by side as `size="sm"` buttons (:123-142, [DS-09](../shared/forms.md)). | Accept from the details sheet (COLLAB-IN-01), or show a short `ConfirmDialog` ("Accept on behalf of <Campus>? <Company> will be notified."). Keep Decline's reason dialog. | From the second audit |
| 6 | Medium | **Open posts show "No open posts right now" while loading, and failures look empty** (COLLAB-IN-03). The Open posts section never checks `discover.isLoading` (:164). During the first fetch it shows the empty message, then flips to the list. Neither query reads `isError`: Invitations show "No invitations waiting for you." on failure (:105-114), and Open posts show "No open posts right now." (:164-167). | Add a skeleton for `discover.isLoading`. If `isError`, render `InlineErrorFallback` with `refetch` for each section. Use `StateDisplay variant="empty"` for real empties. | From the second audit |
| 7 | Medium | **Only the first 20 open posts; no history of answered invites** (COLLAB-IN-04). `useDiscoverCollaborations({ page: 1, perPage: 20 })` (:60) with no pagination control. Answered invites drop out after `invalidateQueries` (use-company-collaborations.ts:106), and nothing on the page lists previously accepted or declined collaborations (`status`, `responded_by_name`, `responded_at` exist in the type, jobs.types.ts:744-747). | Add a "Load more" button or `Pagination` under Open posts. Add a third section or tab, "Responded", listing status chip + responded by/at + reason. | From the second audit |
| 8 | Low | **Native `<select>` and ad-hoc header and empty states** (COLLAB-IN-05). The Claim dialog uses a raw `<select className="h-10 … rounded-xl">` (:259-274). The header and empty states are hand-rolled. | Use the shadcn `Select` (or `RadioGroup` when there are 3 targets or fewer, so all options are visible), plus `PageHeader` and `StateDisplay`. | From the second audit |
| 9 | Low | **"Open posts" pops in late for IG leads** (COLLAB-IN-06). The whole Open posts section renders only when `targets.length > 0` (:151). `useLeadTargets` resolves asynchronously, so the section appears after the first paint and shifts content. | Render the section with a skeleton while targets load, and hide it only when targets have resolved to empty. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 10 | Low | **Busy state blocks only the row being answered, not other rows in parallel** (COLLAB-IN-B1). One `useMutation` instance is shared (:61), and `busy(id)` compares against `respond.variables?.id` (:71-72). Firing B overwrites `variables`, so A's buttons re-enable mid-request and A can be submitted twice. Both requests still run, since react-query doesn't cancel the first. | Both requests complete. | Needs checking |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Cards are text on the left and actions on the right (`sm:flex-row`, :35). Fine. |
| Tablet 768×1024 | Same as desktop. Fine. |
| Mobile 390×844 | Cards stack: text, then the action row (`flex-col`, :35). The `h-8` Accept/Decline buttons sit next to each other with an 8px gap, so a mis-tap is likely (COLLAB-IN-02, [DS-09](../shared/forms.md)). The dialogs are `sm:max-w-md`, which is fine. The h1 at `text-3xl` with an `h-8` icon may wrap to 2 lines. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Accept/Decline buttons don't name the invite (all rows say "Accept") | :123-142 | Medium | `aria-label={\`Accept ${post.title}\`}` or `aria-describedby` → title id |
| Loading skeleton isn't announced | :103-104 | Low | `aria-busy` on the section |
| Good: `aria-labelledby` sections, `aria-hidden` icons, labelled dialog inputs | :95-102, :205, :258 | — | Use as reference |
| Touch targets `size="sm"` ([DS-09](../shared/forms.md)) | This page | Low | `size="default"` on mobile |

## Modals and sheets

**Drawn above:** Claim this collaboration; Decline this invitation?.

## Table, modal, sheet or page?

Two paged **lists** of cards, since messages are text to read. Decline uses a **dialog**, claim a confirm.

## Data and images kept

Nothing is removed. Invitations waiting, open posts, company, message, claim, accept, decline.

## Field check

7 of the 7 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `PageHeader`, `Card`, `Button`, `ConfirmDialog`, `StateDisplay`

[Back to the index](../README.md)
