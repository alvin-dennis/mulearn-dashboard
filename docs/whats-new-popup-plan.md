# What's New popup: UI/UX audit, redesign and plan

Status: plan only. No code has changed. The audit comes from reading the code; the popup hasn't been checked in a browser.

## How it shows today

![The current popup on a laptop and a phone, filled with the 15 unreleased changes](./whats-new-today.png)

- It opens over any dashboard page when the newest version in `CHANGELOG.md` hasn't been closed in this browser. Accounts under 7 days old never see it.
- It shows that version's full notes, with "Read more" (opens the Changelog) and "Got it".
- Got it, Read more, X and Esc all close it. Clicking outside does nothing.
- If nobody closes it, it returns on every reload for 21 days.

## Problems

1. **High: it comes back after every login.** Logging out deletes the cookie that remembers it was closed.
2. **High: everyone gets the same notes.** Version 5.8.0 told learners about an Admin-only settings page.
3. **High: the next one is a wall of text.** 15 changes are waiting for release, 966 words in all.
4. **Medium: tiny fixes interrupt people.** Version 5.8.1 only made profile photos round, yet it opens a popup.
5. **Medium: nothing to act on.** There are no links to the new features, no icons, and new features and fixes are mixed.
6. **Low: weak wording.** "5.8.1 is now available" means little to a learner.

## The new design

### Popup

![The new popup on a laptop and a phone, in light and dark themes](./whats-new-popup.png)

- Up to 3 highlights, each with an icon, a title and one line. The whole row opens that page.
- "See all 15 changes" opens the Changelog. "Got it" closes the popup.
- On phones it is a bottom sheet with full-width buttons.

### Roles and small fixes

![Highlights for a learner, campus lead, intern and admin, and the dot for small fixes](./whats-new-roles.png)

- People only see highlights for pages in their own sidebar. Pages for their role come before the common ones.
- If a release has no highlights for someone, they get a dot on the profile photo instead of a popup.
- A new "What's new" row in the profile menu opens the Changelog and clears the dot.

## Where the highlights come from: the changeset

Each change already has a Markdown file in `.changeset/`. To highlight one, add a hidden comment under its text:

```md
---
"mulearn-dashboard": minor
---

**Campus Score** — Campus Leads record their campus's learning circles, ...

<!-- whats-new
text: Record your campus's work, submit it and follow each review.
link: /dashboard/campus/score
-->
```

- **Title:** the bold text at the start of the change. 43 of the 70 changes in the last 12 releases already have one. Without one, the change can't be a highlight.
- **Line:** `text`, up to about 70 characters.
- **Page:** `link`. It also decides the icon and who sees it, using the matching sidebar row.
- **No comment:** the change still goes in the Changelog, but not in the popup.
- **Two groups, two pages:** add two comments to the same file.

### What I checked
- The Changesets GitHub changelog tool (0.7.0) copies the comment into `CHANGELOG.md` unchanged. I ran it on a sample in this format.
- The comment stays hidden when rendered with the same Markdown setup as the Changelog page and the current popup.
- The release workflow copies `CHANGELOG.md` to GitBook, so the comment goes there too. Check that GitBook hides it on the first release.
- The tool reads lines starting with `pr:`, `commit:`, `author:` or `user:` as its own settings, so the comment must not use those names.

## Build steps

1. `src/lib/whats-new.ts`: read the comments for the newest version and return its highlights, version and number of changes. Reuse `parseChangelog` from `src/lib/changelog.ts`.
2. `dashboard-overlays.tsx`: match each link to the person's sidebar rows, then choose popup, dot or nothing. Keep the 7-day rule for new accounts.
3. `whats-new-popup.tsx`: the new layout, with a bottom sheet on phones.
4. `app-topbar.tsx`: the dot and the "What's new" row.
5. `logout/route.ts`: stop deleting the cookie.
6. `whats-new-actions.ts`: save that the popup was shown as soon as it opens, so it appears once per release instead of for 21 days.
7. Add the comment to the changesets waiting for release: Campus Score, Leaderboard search, Profile sharing, Learning circles, Intern dashboard, Intern task karma, Management search and Problem statements.
8. `CONTRIBUTING.md`: explain the comment. Add a test that fails when a highlight has no title, no text or a link that isn't in the sidebar.
9. Test each role, small fixes, new accounts, and logging out and back in. Then check phone and desktop in both themes.

## Decisions made (2 January 2027)

- Closing the popup is remembered per browser. It shows once more on a new device, and two people sharing a browser share the setting.
- Highlights come from the changeset Markdown, not a separate file.
