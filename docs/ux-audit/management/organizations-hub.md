# Organization hub

| | |
|---|---|
| **Route** | `/dashboard/management/organizations` |
| **Score today** | 4/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 2 medium, 2 low |

Descriptions here promise different things from what the pages do.

**What makes this page its own:** The one page where "transfer" looks different from the rest, because it can't be undone.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Organization hub, laptop](../assets/existing/code_management_organizations-hub.webp)

**Phone**

![Existing: Organization hub, phone](../assets/existing/code_management_organizations-hub-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Organization hub](../assets/proposed/management_organizations-hub.light.webp)

### Dark theme

![Proposed, dark: Organization hub](../assets/proposed/management_organizations-hub.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | "Handle ownership transfers between organizations" describes merging members from one college into another. | [`management-sections.ts:260`](../../../src/lib/management-sections.ts#L260) | "Move everyone from one organization to another." |
| 2 | Medium | "Manage user affiliations" is really the list of universities that colleges belong to. | [`management-sections.ts:244`](../../../src/lib/management-sections.ts#L244) | "Universities and bodies colleges belong to." |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | Medium | **Card descriptions don't match the destination pages (and understate a destructive tool)** (MGT-ORG-01). In `ORG_ITEMS` ([`management-sections.ts:225-263`](../../../src/lib/management-sections.ts#L225)): "Organization Affiliation — Manage user affiliations with organizations." but the page manages university affiliations for colleges (affiliation `page.tsx:8`, `affiliation-view.tsx:146-148`); "Organization Departments — Manage organizational departments and structure." but the page manages a flat list of academic department names; "Organization Transfer — Handle ownership transfers between organizations." but the page transfers user links/merges orgs and **permanently deletes** the source (transfer `page.tsx:8`); "Organization Verification" opens the "Role Verification" page's "College" tab. | "University affiliations — Universities colleges are affiliated to."; "Departments — Academic department names offered at registration."; "Transfer & merge — Move members to another organization and delete the source. Irreversible." with a `destructive` icon tile; "Organization requests — Review new organizations submitted by users." | File changed since; recheck when you fix it |
| 4 | Low | **Single-card hub for Associates (two cards for Fellows)** (MGT-ORG-02). Associates pass `visibleItems.length > 0` with only "Organization Affiliation" visible (`page.tsx:18-24`), so they land on a hub with one card. | If `visibleItems.length === 1`, `redirect(visibleItems[0].href)`; or link the Management landing card straight to the single destination for that role. | From the second audit |
| 5 | Low | **Verification card uses a red (destructive) tile; same hub a11y gaps as Verification Portal** (MGT-ORG-03). "Organization Verification" uses `bg-destructive/15 text-destructive` with a `CheckCircle` (`management-sections.ts:262`) while the actually destructive Transfer card is purple (`:254`). Card titles are `<p>` not headings, no explicit `focus-visible` style, hover translate without reduced motion (`page.tsx:57-70`, [DS-02](../shared/design-direction.md), [DS-05](../shared/buttons-and-colour.md)). | Swap colours (Transfer → destructive, Verification → success/brand); apply the MGT-VER-03 fixes in the shared hub component. | File changed since; recheck when you fix it |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 3 + 2 cards. |
| Tablet 768×1024 | 2 + 2 + 1. |
| Mobile 390×844 | Single column, full-width link cards. Good. |

## Table, modal, sheet or page?

**List** of links. No dialog.

## Data and images kept

Nothing is removed. Manage Organizations, Affiliation, Departments, Transfer, Verification.

## Field check

1 of the 1 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `PageHeader`, `Card`, `Button`

[Back to the index](../README.md)
