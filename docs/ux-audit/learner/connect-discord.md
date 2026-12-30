# Connect Discord

| | |
|---|---|
| **Route** | `/dashboard/connect-discord` |
| **Score today** | 6/10 |
| **How it was checked** | browser: learner, then compared with the second audit you supplied |
| **Findings** | 3 high, 3 medium, 7 low |

The four steps are clear. The heading and the bot's name need explaining.

**What makes this page its own:** One path with four stops. The only big button is the one you need now.

## Existing UI

**Page**

![Existing: Connect Discord, page](../assets/existing/student_connect-discord.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Connect Discord](../assets/proposed/learner_connect-discord.light.webp)

### Dark theme

![Proposed, dark: Connect Discord](../assets/proposed/learner_connect-discord.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | "Select Aaronchettan" assumes people know it is the helper bot. | Seen | "Message Aaronchettan, our Discord bot". |
| 2 | Medium | "Join Community using your µID" and "Onboarding Flow" describe the system. | Seen | "Connect your Discord" and "How it works". |
| 3 | Medium | The muid copy control is purple gradient text. | Seen | An outline button labelled Copy muid. |
| 4 | Low | Join and Follow Us have equal weight. | Seen | Follow Us becomes a text link after the steps. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | High | **Tablet: guidelines panel and step cards are clipped** (DISC-01). At `md` the hero becomes a row with a fixed `w-[350px]` guidelines panel (client.tsx:269) beside the action column inside `overflow-hidden`, and the steps switch to `md:grid-cols-4` (client.tsx:313). With the 240px desktop sidebar still present ([DS-16](../shared/app-shell.md)) only ~480px remain. | Switch the row layout and the 4-column grid at `lg`/`xl` instead of `md`, make the panel `w-full lg:w-[350px]`, and use `md:grid-cols-2 xl:grid-cols-4` for steps. Fix [DS-16](../shared/app-shell.md) globally. | From the second audit |
| 6 | High | **Two different connection methods are explained at once** (DISC-02). "Join Community" sets `window.location.href = env.NEXT_PUBLIC_DISCORD_AUTH_URL` (client.tsx:233-236), an OAuth link that returns to this page with `?code=` and connects automatically (client.tsx:31-56). The "Onboarding Flow" below tells users to find the bot "Aaronchettan", click "Connect µID" in a DM and paste their µID (client.tsx:330-375). | Pick one primary path. If OAuth is the main path: one CTA "Connect with Discord", a short "What happens next" (authorise → you're added to the server → done), and move the bot/µID method into a collapsed "Having trouble? Link manually" section with the copy-µID control inside it. | From the second audit |
| 7 | Medium | **The µID copy control looks like a link and isn't labelled as "copy"** (DISC-03). A ghost button showing a copy icon and the user's µID in purple (client.tsx:205-218). Its accessible name is just the µID string. Step 4 says "Enter your copied µID", but copying is not a numbered step. | Render a labelled read-only field: "Your µID" + monospace value + "Copy" button (`aria-label="Copy µID"`), and announce "Copied" via `aria-live`. | From the second audit |
| 8 | Low | **"Follow Us" (Instagram) competes with the primary action** (DISC-04). An outline "Follow Us" button sits in the same row as the main CTA (client.tsx:252-264). | Move social links to a footer line or remove. | From the second audit |
| 9 | Low | **Heading levels skipped and inverted; decorative step numbers** (DISC-05). h1 → h3 → h2 → h4 (client.tsx:192, 271, 310, 320). Step numbers are large text at 30% opacity. | h2 "Community guidelines", h2 "How to connect", h3 per step; render steps as an `<ol>` so numbers are semantic. | From the second audit |
| 10 | Low | **Guidelines disappear on mobile** (DISC-06). The guidelines panel is `hidden md:flex` (client.tsx:269). | Show it below the steps on mobile, or as a collapsible. | From the second audit |
| 11 | Low | **Tab title mixes two different "µ/μ" characters and duplicates the suffix** (DISC-07). Metadata title `"Connect Discord \| µLearn"` (page.tsx:7) uses the micro sign U+00B5; the root template appends " \| μLearn" with Greek mu U+03BC → "Connect Discord \| µLearn \| μLearn" ([DS-22](../shared/app-shell.md)). The body also mixes "µID"/"µLearn" (U+00B5) with "μLearn" elsewhere. | Title "Connect Discord"; standardise on U+03BC in copy (a one-off codemod). | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 12 | Low | **"Go back to Dashboard" goes to Profile** (DISC-B1). `router.push("/dashboard/profile")` (client.tsx:171-176). | `/dashboard`. | From the second audit |
| 13 | Low | **External links opened without `noopener`** (DISC-B2). `window.open(url, "_blank")` with no features (client.tsx:123-128, 222-227, 253-258). The auto-open after success correctly sets `rel="noopener noreferrer"` (client.tsx:40-44). Use `<a href target="_blank" rel="noopener noreferrer">` (`Button asChild`) instead. | New tab without access to `window.opener`. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Good: hero with side panel, four steps in a row. |
| Tablet 768×1024 | Broken: side panel clipped, step cards too narrow, text overflows (DISC-01). |
| Mobile 390×844 | Stacks cleanly; guidelines hidden (DISC-06); CTAs wrap onto separate lines; 1467px tall. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Copy button name is the µID only, no verb; no live "Copied" announcement (toast only) | client.tsx:205-218 | Medium | `aria-label="Copy µID"`, `aria-live` |
| Heading order h1→h3→h2→h4 | Automated headings | Low | Fix levels, `<ol>` steps |
| "Join Community" white on brand blue 3.88:1; "Follow Us" blue on white 3.53:1 | probe.js | Medium | [DS-18](../shared/buttons-and-colour.md) |
| Result-state titles are `h2` with no `h1` in connecting/connected/failed states | client.tsx:91,113,155 | Low | Use `h1` in those states |

## Table, modal, sheet or page?

Page with a numbered list. No dialog.

## Data and images kept

Nothing is removed. Copyable muid, Join Community, Follow Us, three guidelines, four steps.

## Field check

4 of the 10 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Connect Discord \| µLearn; Connection Successful!; Connection Failed; Onboarding Flow; Select Aaronchettan; Verify & Onboard.

## Components

- **Reuse as they are:** `Card`, `Button`, `Badge`

[Back to the index](../README.md)
