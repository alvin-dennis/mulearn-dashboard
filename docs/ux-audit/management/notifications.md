# Notifications

| | |
|---|---|
| **Route** | `/dashboard/management/notifications` |
| **Score today** | 7/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 3 medium, 3 low |

The most careful admin screen: real error states, previews and filters.

**Keep:** "Couldn't load the activity log" with retry, and "No activity matches these filters" with Clear filters.

**What makes this page its own:** You write on the left and see the exact phone notification on the right, with how many people get it.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Notifications, laptop](../assets/existing/code_management_notifications.webp)

**Phone**

![Existing: Notifications, phone](../assets/existing/code_management_notifications-phone.webp)

**Tab: access**

![Existing: Notifications, tab: access](../assets/existing/code_management_notifications.tab-access.webp)

**Tab: activity log**

![Existing: Notifications, tab: activity log](../assets/existing/code_management_notifications.tab-activity-log.webp)

**Tab: delivery**

![Existing: Notifications, tab: delivery](../assets/existing/code_management_notifications.tab-delivery.webp)

**Tab: push campaigns**

![Existing: Notifications, tab: push campaigns](../assets/existing/code_management_notifications.tab-push-campaigns.webp)

**Tab: settings**

![Existing: Notifications, tab: settings](../assets/existing/code_management_notifications.tab-settings.webp)

**Dialog: Cancel this campaign?**

![Existing: Notifications, dialog: cancel this campaign?](../assets/existing/code_management_notifications.modal-cancel.webp)

**Dialog: Send Platform Announcement**

![Existing: Notifications, dialog: send platform announcement](../assets/existing/code_management_notifications.modal-new-announcement.webp)

**Dialog: New push campaign**

![Existing: Notifications, dialog: new push campaign](../assets/existing/code_management_notifications.modal-new-push.webp)

**Dialog: Send now?**

![Existing: Notifications, dialog: send now?](../assets/existing/code_management_notifications.modal-send-now.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Notifications](../assets/proposed/management_notifications.light.webp)

### Dark theme

![Proposed, dark: Notifications](../assets/proposed/management_notifications.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Not connected | Push isn't connected on this server | You can still prepare settings and campaigns. | Settings |
| No match | No activity matches these filters | Check your filters and try again. | Clear filters |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Sending to everyone needs a count and a clear stop. | [`admin-broadcast-dialog.tsx:91`](../../../src/features/notification/components/manage/admin-broadcast-dialog.tsx#L91) | "Send to 4,120 people?" in the last step. |
| 2 | Medium | "Actor muid" as a filter. | [`activity-log-card.tsx:106`](../../../src/features/notification/components/manage/activity-log-card.tsx#L106) | "Sent by". |
| 3 | Low | Visible days is a bare number. | [`admin-broadcast-dialog.tsx:196`](../../../src/features/notification/components/manage/admin-broadcast-dialog.tsx#L196) | "Show for 7 days, until 6 Jan". |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | Medium | **Unauthorised users are silently redirected** (MGT-NOTIF-01). `requireCapability` redirects to `/dashboard?unauthorized=true` (lib/auth/server.ts:186-197). Other restricted pages render a lock screen instead ([DS-24](../shared/states.md)). | Render a lock state: "Notifications is limited to Admins and people they add. Ask an Admin to grant you access." ([DS-24](../shared/states.md) recommendation). | From the second audit |
| 5 | Medium | **Tabs scroll sideways on phones with no visible affordance** (MGT-NOTIF-02). The tab strip is `overflow-x-auto … [scrollbar-width:none]` (notifications-client.tsx:76-77) holding 5–6 tabs with icons ("Announcements", "Push campaigns", "Delivery", "Activity log", "Settings", "Access"). | Add edge fade masks and `scrollIntoView` for the active tab, or switch to a `Select` under `sm`. | From the second audit |
| 6 | Low | **Settings tab is shown to non-admins as a read-only panel** (MGT-NOTIF-03). Only "access" is admin-only (manage-tabs.ts:34); "settings" renders `PushSettingsPanel canEdit={false}` for delegated users (client.tsx:113-115). | Show a short note "Only Admins can change these settings" at the top of the panel when `canEdit` is false. | Needs checking |
| 7 | Low | **"Notifications" name collides with the personal notifications bell** (MGT-NOTIF-04). Sidebar item and h1 are "Notifications" (nav-config.ts:575-577, client.tsx:71); the top-bar bell is also "Notifications" for the user's own inbox. | "Announcements & push" (or "Broadcasts") for the management page. | From the second audit |

## Screen sizes

| Viewport | Findings (source) |
|---|---|
| Desktop 1440×900 | Tabs fit in one row; panels full width. |
| Tablet 768×1024 | Likely fits; with the 240px sidebar ([DS-16](../shared/app-shell.md)) the 6 tabs may overflow into the hidden-scroll strip. Needs further verification. |
| Mobile 390×844 | Tab strip scrolls sideways with no scrollbar (MGT-NOTIF-02). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Hidden horizontal scroll on tab list | client.tsx:76-77 | Medium | Fade edges / Select on mobile |
| Redirect with no on-page explanation | server.ts:192-194 | Medium | Lock screen |
| Positive: tab list `aria-label="Notification tools"`, labelled filters and row actions | client.tsx:81, announcements-panel.tsx:230-297 | — | Reuse as reference pattern |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| New announcement | Title, message, link, days | Keep; add a preview |
| Push campaign | Audience and schedule | Keep |
| Announcement and log details | Sheets | Keep |

**Drawn above:** Send Platform Announcement; Karma week; Where a push opens; Who can use Notifications; Activity log filters.

## Table, modal, sheet or page?

Page with **tabs**. Campaigns, announcements and the log are paged **tables**; New push is a **dialog** with a preview; one campaign opens in a **sheet**.

## Data and images kept

Nothing is removed. Announcements (title, description, link, expiry, created, live or expired); push campaigns (title, message, opens, audience by all, roles, groups, colleges or muids, status, schedule, quiet hours, target, sent, skipped, failed, created by); delivery stats (kind, sent, opened, not sent, versions); settings (pause all, limits, quiet hours, reminders with versions, activity pushes); activity log (when, what, who, audience, before and after).

## Field check

75 of the 89 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Notification tools; Limits; Placeholders in braces, like; Save changes; Members of a college; Specific people; Nothing live right now; Nothing has expired yet; More actions; Link URL; Active duration (days); Nothing on this page; Nothing logged yet; Nothing recorded.

## Components

- **Reuse as they are:** `Tabs`, `Table`, `Sheet`, `Dialog`, `Badge`, `QueryErrorState`, `StateDisplay`

[Back to the index](../README.md)
