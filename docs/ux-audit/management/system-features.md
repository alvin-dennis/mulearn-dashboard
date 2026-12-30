# Features

| | |
|---|---|
| **Route** | `/dashboard/management/system/features` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 2 high, 4 medium, 3 low |

Two areas: the Grit Meter switch, and the app versions people must have. Saving the versions can lock people out of the mobile app.

**What makes this page its own:** You see the update screen exactly as it will appear on a learner's phone before you force it on anyone.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Features, laptop](../assets/existing/code_management_system-features.webp)

**Phone**

![Existing: Features, phone](../assets/existing/code_management_system-features-phone.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Features](../assets/proposed/management_system-features.light.webp)

### Dark theme

![Proposed, dark: Features](../assets/proposed/management_system-features.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Raising the minimum version blocks people on older apps at once. | [`app-version-item.tsx`](../../../src/features/app-version/components/app-version-item.tsx) | Confirm, with that sentence. |
| 2 | Medium | The Grit Meter switch and the app versions sit together with nothing to say who each one affects. | [`features-client.tsx`](../../../src/app/%28dashboard%29/dashboard/management/system/features/features-client.tsx) | Two titled sections, each with one line on who sees the change. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | High | **Grit Meter switch has no accessible name** (MGT-SYS-FEAT-01). `<Switch checked onCheckedChange disabled />` has no `id`/`<Label htmlFor>`, `aria-label` or `aria-labelledby` ([`grit-meter-item.tsx:59-63`](../../../src/features/grit-meter/components/grit-meter-item.tsx#L59)). The "Grit Meter" text is a sibling `<span>` ([`grit-meter-item.tsx:34`](../../../src/features/grit-meter/components/grit-meter-item.tsx#L34)) and isn't linked to the switch. | Give the title `id="grit-meter-label"` and the description `id="grit-meter-desc"`, then set `aria-labelledby="grit-meter-label" aria-describedby="grit-meter-desc"` on the `Switch`. Alternatively, wrap the title in `<Label htmlFor="grit-meter-switch">`. | The cited code is unchanged |
| 4 | Medium | **Platform-wide toggle flips instantly on one click** (MGT-SYS-FEAT-02). `onCheckedChange={handleToggle}` calls `toggleMutation.mutate(checked)` immediately ([`grit-meter-item.tsx:22-24,61`](../../../src/features/grit-meter/components/grit-meter-item.tsx#L22)). The feature controls "daily activity tracking, HP decay, and level floor protection" for every learner. | Wrap the change in the shared `ConfirmDialog`: "Turn off Grit Meter for all learners? Daily HP decay and level floor protection stop until you turn it back on." The success toast should state the new state. | The cited code is unchanged |
| 5 | Medium | **Load error shown as "Disabled" (no error state)** (MGT-SYS-FEAT-03). Only `isLoading` is read ([`grit-meter-item.tsx:16`](../../../src/features/grit-meter/components/grit-meter-item.tsx#L16)). On error, `isEnabled = data?.enabled ?? false` and the badge says "Disabled" ([`grit-meter-item.tsx:19,46`](../../../src/features/grit-meter/components/grit-meter-item.tsx#L19)). The app-version item next to it correctly uses `QueryErrorState` ([`app-version-item.tsx:89-94`](../../../src/features/app-version/components/app-version-item.tsx#L89)). See [DS-11](../shared/states.md). The functional effect is described in MGT-SYS-FEAT-B1. | On `isError`, replace the badge and switch with `<InlineErrorFallback message="Couldn't load Grit Meter status" onRetry={refetch} />` and keep the switch disabled. | The cited code is unchanged |
| 6 | Low | **Page copy overstates scope; one-item page for non-Admins** (MGT-SYS-FEAT-04). The subtitle says "Configure system feature flags, status, and toggles." ([`page.tsx:31`](../../../src/app/%28dashboard%29/dashboard/management/system/features/page.tsx#L31)) and the hub card says "Manage system feature flags and toggles." ([`management-sections.ts:313`](../../../src/lib/management-sections.ts#L313)). Associates and Fellows get a single switch in a "Gamification" category. | Change the subtitle to "Turn platform features on or off and manage mobile app updates." (Admin) or "Turn platform features on or off." (others), chosen with `isAdmin`. | File changed since; recheck when you fix it |
| 7 | Low | **Label and switch far apart on wide screens** (MGT-SYS-FEAT-05). The page container is full width (`w-full`, [`features-client.tsx:16`](../../../src/app/%28dashboard%29/dashboard/management/system/features/features-client.tsx#L16)) and the row is `flex justify-between` ([`grit-meter-item.tsx:27`](../../../src/features/grit-meter/components/grit-meter-item.tsx#L27)). On a 1440 px screen the switch sits ~1000 px from its label. | Wrap the content in `max-w-3xl`. The app-version grid also reads better at that width. | The cited code is unchanged |
| 8 | Low | **Raw palette colours and low-contrast "Enabled" badge** (MGT-SYS-FEAT-06). The "Enabled" badge is `text-emerald-600` on `bg-emerald-500/15` ([`grit-meter-item.tsx:42`](../../../src/features/grit-meter/components/grit-meter-item.tsx#L42)). The category icon uses `bg-purple-500/15 text-purple-600` ([`features-client.tsx:19`](../../../src/app/%28dashboard%29/dashboard/management/system/features/features-client.tsx#L19)). This is the same tint-on-tint contrast problem as [DS-05](../shared/buttons-and-colour.md), plus token bypass ([DS-08](../shared/design-direction.md)). | Use `Badge variant="success"`-style tokens (`bg-success/15 text-success-foreground`, or a darker success text token), and `bg-brand-purple/15 text-brand-purple` for the icon. | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 9 | Medium | **After a failed status fetch, the switch stays enabled and shows "off"** (MGT-SYS-FEAT-B1). `isLoading` becomes false, `isEnabled` falls back to `false`, the badge reads "Disabled", and the switch is interactive ([`grit-meter-item.tsx:16-19,62`](../../../src/features/grit-meter/components/grit-meter-item.tsx#L16)). Clicking it sends `mutate(true)` for a feature that is already on. A user who believes it is off can't trust what they see. | An error state with retry, and the switch disabled. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Full-width rows, so the switch is far from its label (MGT-SYS-FEAT-05). The app-version grid `sm:grid-cols-[15rem_1fr_1fr]` is well proportioned. |
| Tablet 768×1024 | Fine. |
| Mobile 390×844 | The Grit Meter row keeps the icon, text and switch on one line. The text wraps and the switch stays reachable. App-version fields stack correctly: version fields go two-up (Android/iOS) with visible platform labels, and the store link goes full width ([`app-version-item.tsx:176-184`](../../../src/features/app-version/components/app-version-item.tsx#L176)). The switch hit area is small ([DS-09](../shared/forms.md)). |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Heading levels skip from `h1` to `h3` | [`features-client.tsx:67`](../../../src/app/%28dashboard%29/dashboard/management/system/features/features-client.tsx#L67) | Low | Use `h2` for category titles |
| Loading spinners have no text alternative | [`grit-meter-item.tsx:36,58`](../../../src/features/grit-meter/components/grit-meter-item.tsx#L36) | Low | Add `aria-label="Loading"` / `role="status"` (if `Spinner` does not already) |
| App-version form labelling is correct (sr-only platform + field label, help and error via `aria-describedby`) | [`app-version-item.tsx:201-226`](../../../src/features/app-version/components/app-version-item.tsx#L201) | — | Use it as the model for the other forms |

## Modals and sheets

**Drawn above:** Require version 5.6.0 or later?; Turn off Grit Meter?.

## Table, modal, sheet or page?

Two **cards** with forms and a phone preview. Turning Grit Meter off or raising a minimum uses `ConfirmDialog`.

## Data and images kept

Nothing is removed. Grit Meter switch with its description; Android and iOS latest version, minimum version, store link.

## Field check

10 of the 10 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `PageHeader`, `Card`, `Input`, `ConfirmDialog`

[Back to the index](../README.md)
