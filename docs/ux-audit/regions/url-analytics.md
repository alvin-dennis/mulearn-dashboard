# Link analytics

| | |
|---|---|
| **Route** | `/dashboard/url-shortener/[id]/analytics` |
| **Score today** | 5/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 5 medium, 4 low |

Nine breakdowns of equal size, including visitors' IP addresses.

**Keep:** Separate "No Analytics Yet" and "Failed to Load" states.

**What makes this page its own:** Three questions, three tabs: when, where and how people opened your link.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Link analytics, laptop](../assets/existing/code_regions_url-analytics.webp)

**Phone**

![Existing: Link analytics, phone](../assets/existing/code_regions_url-analytics-phone.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Link analytics](../assets/proposed/regions_url-analytics.light.webp)

### Dark theme

![Proposed, dark: Link analytics](../assets/proposed/regions_url-analytics.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| No clicks | No clicks recorded yet | Share your link to start seeing data. | Copy link |
| Bad address | We can't find this link | It may have been deleted. | URL Shortener |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Visitor IP addresses are listed on the page. | [`analytics-view.tsx:513`](../../../src/features/url-shortener/components/analytics-view.tsx#L513). Also in the second audit (URL-AN-03) | Keep the data behind an "IP addresses" tab, and check who needs it. Replace it with "Unique visitors" (count of distinct IPs) as a KPI, or mask the last octet (`203.0.113.x`). Keep the raw IP list Admin-only if it is truly needed. |
| 2 | Medium | "Scroll to see more" in tiny text is the only sign of hidden rows. | [`browser-breakdown.tsx:78`](../../../src/features/url-shortener/components/browser-breakdown.tsx#L78) | Top five, then Show all. |
| 3 | Medium | Nine cards compete. | [`analytics-view.tsx:462`](../../../src/features/url-shortener/components/analytics-view.tsx#L462) | Three tabs. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **The link URLs and KPI labels are 11px** (URL-AN-01). The short URL and destination URL are `font-mono text-[11px]` and truncated (analytics-view.tsx:376, :393). KPI labels and the clicks badge are also `text-[11px]` (:192, :465). | `text-sm` mono for the short URL and `text-sm text-muted-foreground` for the destination, with a `title={long_url}` tooltip plus an "Open destination ↗" link. KPI labels at `text-xs`. | From the second audit |
| 5 | Medium | **Custom tab bar has no tab semantics** (URL-AN-04). On desktop, `TabBar` is plain `Button`s switching `variant` (analytics-view.tsx:140-151), with no `role="tablist"/"tab"`, no `aria-selected`/`aria-pressed`, and no arrow keys. On mobile it is a `Select` with no label (:124-136). The panel has no heading, so a screen-reader user doesn't know which panel is "Geo", "Tech" or "Traffic". | Use the shared `Tabs`/`TabsList`/`TabsTrigger` (Radix gives the roles and arrow keys). Give each panel a visible title ("Location", "Technology", "Traffic") as an `h2`. | From the second audit |
| 6 | Medium | **No date range, and the timeline is always all-time** (URL-AN-05). Only `time_based_data.all_time` is plotted (analytics-view.tsx:471-474). There is no 7d/30d/all selector. | Add a `ToggleGroup` (7 days / 30 days / All time) in the timeline header and filter `all_time` client-side if the API has no buckets. | From the second audit |
| 7 | Low | **The "Distribution" tab is a single bar of the total** (URL-AN-02). Traffic panel › "Distribution" renders `ClicksChart total={total_clicks}` (analytics-view.tsx:514, :519). That component draws one horizontal bar, `[{ name: "Clicks", value: total }]` (clicks-chart.tsx:25-26). | Remove the tab. If a distribution view is wanted, show clicks by weekday or hour from `time_based_data`. | From the second audit |
| 8 | Low | **Back link loses its text on mobile and is a Link wrapped around a Button** (URL-AN-06). `<Link aria-label="Back"><Button variant="link">…<span className="hidden sm:inline">URL Shortener</span></Button></Link>` (analytics-view.tsx:341-350) puts a button inside a link, giving two tab stops and invalid nesting. On mobile only the arrow shows. Refresh is also icon-only on mobile (:361) but has no `aria-label` there. | `<Button asChild variant="ghost"><Link href="/dashboard/url-shortener"><ArrowLeft/> URL Shortener</Link></Button>`. Add `aria-label="Refresh analytics"` to Refresh. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 9 | Low | **"Retry" on the invalid-ID state refetches the same missing ID** (URL-AN-B1). The "Invalid URL ID" state's only action is "Retry" → `handleRefresh` → `refetch()` for the same empty id (analytics-view.tsx:268-276), which can never succeed. It should link to `/dashboard/url-shortener`. | A way back to the list. | From the second audit |
| 10 | Low | **Mobile Refresh button has no accessible name** (URL-AN-B2). The text is `hidden sm:inline` (analytics-view.tsx:361) and there is no `aria-label`, so it is announced as an unlabelled button. | "Refresh analytics". | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 5 KPI pills in a row (`lg:grid-cols-5`), full-width timeline, 3 breakdown panels (`lg:grid-cols-3`). Panel tab buttons are `text-xs` in narrow columns, and three tabs per panel at about 400px may wrap. |
| Tablet 768×1024 | 4 KPI columns, so the 5th pill ("Created") wraps alone to a second row (`md:grid-cols-4`, :403). Panels stack. The tab bar becomes a `max-w-[200px]` Select (:124). |
| Mobile 390×844 | 2-column KPIs (5 pills → last one orphaned). The URL strips stack (`flex-col sm:flex-row`). The page is fine overall. The copy and open icons are 28px and 12px targets (:98, :387; [DS-09](../shared/forms.md)). |

Recommended: use 4 KPI pills (move "Created" next to the title as meta text) so the grid divides evenly at every breakpoint.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Only one heading on the page; panels have no headings | :461, :167-172 | Low | `h2` per section |
| Charts have no text alternative (timeline) | timeline-chart.tsx | Medium | Summary text, e.g. "Peak: 120 clicks on 3 Dec", or a data table |
| Icon-only Refresh on mobile | :361 | Low | `aria-label` |
| Open-in-new-tab icon target 12px | :387 | Low | Pad to 32px+ |

## Table, modal, sheet or page?

Page of charts in **tabs** (When, Where, How). IPs move to the last tab as a **table**.

## Data and images kept

Nothing is removed. Total clicks, countries, regions, cities, created; click timeline, country, region, city, browser, platform, device and source breakdowns with count and percentage, IP addresses; copy, open, refresh.

## Field check

21 of the 26 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** URL Analytics; Invalid URL ID; Open short URL in new tab; Distribution; Scroll to see more.

## Components

- **Reuse as they are:** `StatCard`, `Tabs`, `Card`, `Table`, `StateDisplay`, `QueryErrorState`

[Back to the index](../README.md)
