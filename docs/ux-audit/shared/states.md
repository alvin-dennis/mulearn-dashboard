# Loading, empty and error states

| | |
|---|---|
| **Applies to** | every page |
| **Score today** | 5/10 |
| **How it was checked** | browser and code |
| **Findings** | 1 critical, 2 high, 6 medium, 2 low |

The illustrated empty states are a strength. The trouble is using them when something actually failed.

**Keep:** "No jobs posted yet" with one action is the pattern to copy.

**What makes this page its own:** One gallery for every "nothing here", private, locked, loading and failed state, so page designs can always show real content.

## Existing UI

This is a pattern used across many pages. The page docs hold the screenshots.

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Loading, empty and error states](../assets/proposed/shared_states.light.webp)

### Dark theme

![Proposed, dark: Loading, empty and error states](../assets/proposed/shared_states.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Critical | A refused or failed request is presented as emptiness. A mentor without approval sees "Nothing here. Yet. Curiosity doesn't always find answers on the first try." | Seen on mentor Sessions and Opportunities with 403 responses | Separate three states: empty, no access, failed. |
| 2 | High | Errors reuse the same "searching" art as an empty search. | `QueryErrorState` | A distinct picture or a plain alert with Retry. |
| 3 | Medium | Default copy is a riddle and has no action. | `StateDisplay` default | Require a title, a reason and one action. |
| 4 | Medium | Loading styles vary: animated logo, spinner, skeleton, blank. | Seen | Skeletons for content, spinner only inside buttons. |
| 5 | Low | Toasts are dark green or dark red in light mode and appear three at once. | Seen on Opportunities | Follow the theme and merge repeats. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 6 | High | **Failed requests render as the normal empty state** (DS-19). An unverified mentor or company sees "nothing here" instead of "available after approval", and admins see "no data" when the API is down, which risks wrong decisions. | Every list reads `isError` and renders `InlineErrorFallback` with a retry. Map 403 to "You don't have access yet" with a reason. Add a global `onError` to `QueryCache` for logging. | Applies to many pages |
| 7 | Medium | **Loading, empty and error states differ by page** (DS-11). Home (skeletons that look like content), company pages (locked chips + sentence + icon), tables ("No data to display"), management (plain text) | Use `StateDisplay` for every empty and no-access state, `SectionErrorFallback` / `InlineErrorFallback` for errors, and skeletons only where layout is known. One "locked / pending verification" component (see DS-24). | Applies to many pages |
| 8 | Medium | **Two different permission / pending patterns** (DS-24). Restricted routes in `route-access.ts` redirect to `/dashboard` with a toast ("You don't have permission to access that page.", ). Company routes render a lock screen ("You're not part of a company on **muLearn**"). Sidebar items for unverified mentors and companies show a lock icon, while pages inside show locked chips or raw errors. | One `AccessState` component with three variants (no access / pending approval / feature locked) explaining why and what to do next, used by both the proxy redirect target and in-page gates. Show it *instead of* the page body, disable primary CTAs with the same reason, and never offer "Try again" for 400/403. Fix the "muLearn" spelling. `CompanyStatusGuard` is the closest existing piece to extend. | Applies to many pages |
| 9 | Medium | **Status labels and numbers the user can't trust** (DS-29). Learning circles, μJourney, campus detail, leaderboard, home, company admin | Derive every status from data (start/end vs now). Add a "prerequisite missing" state ("Link a campus to see analytics · How to link"). Treat "no data" as its own state (hide ranks below a threshold; show a "No activity yet" chart placeholder). Never compute tiles from an errored query. | Applies to many pages |
| 10 | Medium | **Error branches drop the page header; entity errors all look like "not found"** (DS-32). Company Mentors (`:72`) and Tasks (`:106`) replace the page with a red box (`h1=0`); public profile shows "not found or private" for every error; μJourney user shows a red "Failed to load journey" + raw "Private Profile" for a private journey; the LC invite link shows "Invalid or Expired" after a 10s spinner for a 500; circle detail spins forever on failure; job and problem-statement detail show "not found / deleted" for 403 and 5xx | Render `PageHeader` first, then the state. Distinguish private (explain and offer the owner a link to the privacy setting), not found (404 state), no access (DS-24) and server error (retry). Don't retry 4xx responses in react-query. | Applies to many pages |
| 11 | Low | **Wasteful requests that also multiply error toasts** (DS-36). Opportunities and Task Requests fire 4 parallel list queries (one per tab), so a 403 gives 4 stacked toasts; typing "react" in Opportunities search sent 20 requests (no debounce); company Tasks fires 6 requests for tab counts and skeletons the page on every tab change | One query with a status filter plus a counts endpoint (backend observation), a 300ms debounce on search inputs and `placeholderData: keepPreviousData` on tab changes. | Applies to many pages |

## Components

- **Reuse as they are:** `StateDisplay`, `QueryErrorState`, `Skeleton`, `Spinner`
- **New shared component:** `AccessNotice`, for pages a person can see but not use yet (see the [component guide](component-guide.md))

[Back to the index](../README.md)
