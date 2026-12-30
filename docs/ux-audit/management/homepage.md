# Homepage hub

| | |
|---|---|
| **Route** | `/dashboard/management/homepage` |
| **Score today** | 4/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 3 medium, 2 low |

A hub with a single card.

**What makes this page its own:** A hub that shows the same scene visitors see, so editing starts from the public page.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Homepage hub, laptop](../assets/existing/code_management_homepage.webp)

**Phone**

![Existing: Homepage hub, phone](../assets/existing/code_management_homepage-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Homepage hub](../assets/proposed/management_homepage.light.webp)

### Dark theme

![Proposed, dark: Homepage hub](../assets/proposed/management_homepage.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Medium | One link does not need its own page. | [`page.tsx:27`](../../../src/app/%28dashboard%29/dashboard/management/homepage/page.tsx#L27) | Link the management list straight to Career Labs; keep this address working. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 2 | Medium | **One-card hub adds a needless click** (MGT-HOME-01). `HOMEPAGE_ITEMS` has a single entry ([`page.tsx:24-32`](../../../src/app/%28dashboard%29/dashboard/management/homepage/page.tsx#L24)). | Point the Management hub card straight at `/dashboard/management/homepage/career-labs` (and title it "Homepage · Career Labs") until a second homepage section exists. Then make this route `redirect()` there. | The cited code is unchanged |
| 3 | Medium | **Homepage pages are invisible to the Management search** (MGT-HOME-02). The items are a local constant ([`page.tsx:16-32`](../../../src/app/%28dashboard%29/dashboard/management/homepage/page.tsx#L16)) and are missing from `SECTIONS_BY_MODULE` ([`management-sections.ts:346-356`](../../../src/lib/management-sections.ts#L346)), which the hub search uses. | Move `HOMEPAGE_ITEMS` to `management-sections.ts` as `HOMEPAGE_SECTIONS` with `roles: MANAGEMENT_ROLES`, and register it under `"/dashboard/management/homepage"`. | File changed since; recheck when you fix it |
| 4 | Low | **"Homepage" label is ambiguous and gives no preview** (MGT-HOME-03). The module is titled "Homepage" with a `Home` icon ([`management-items.ts:118-125`](../../../src/lib/management-items.ts#L118)), the same metaphor as the dashboard's own home. There is no link to view the public homepage section being edited ([`page.tsx:47-53`](../../../src/app/%28dashboard%29/dashboard/management/homepage/page.tsx#L47)). | Rename it to "Public website" (icon `Globe`) and add a header action "View homepage ↗" (`target="_blank"`). | The cited code is unchanged |
| 5 | Low | **Card title not a heading; no focus style** (MGT-HOME-04). The title is a `<p>` ([`page.tsx:71-73`](../../../src/app/%28dashboard%29/dashboard/management/homepage/page.tsx#L71)). The link has hover lift/ring but no `focus-visible` style ([`page.tsx:61`](../../../src/app/%28dashboard%29/dashboard/management/homepage/page.tsx#L61)). | Use the shared hub card component proposed in MGT-COMM-05, with an `h2` title and a `focus-visible:ring-2`. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | One card in a 3-column grid leaves two thirds of the row empty. |
| Tablet 768×1024 | One card in a 2-column grid. |
| Mobile 390×844 | One full-width card. Fine, but pointless. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Hover motion without reduced-motion handling | [`page.tsx:61-65`](../../../src/app/%28dashboard%29/dashboard/management/homepage/page.tsx#L61) | Low | `motion-reduce:` ([DS-02](../shared/design-direction.md)) |

## Table, modal, sheet or page?

**List** with one link today; it can go straight to Career Labs until more is added.

## Data and images kept

Nothing is removed. Career Labs, the one tool here today, with its description.

## Field check

2 of the 2 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `PageHeader`, `Card`, `Button`

[Back to the index](../README.md)
