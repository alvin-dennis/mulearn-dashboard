# Form fields

| | |
|---|---|
| **Applies to** | every form |
| **Score today** | 5/10 |
| **How it was checked** | browser and code |
| **Findings** | 4 high, 5 medium |

Validation text is mostly good. Labels, dates and control names are uneven.

**What makes this page its own:** Labels above, help below, and the error at the field that caused it.

## Existing UI

This is a pattern used across many pages. The page docs hold the screenshots.

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Form fields](../assets/proposed/shared_forms.light.webp)

### Dark theme

![Proposed, dark: Form fields](../assets/proposed/shared_forms.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Search and filter fields rely on placeholder text, so they have no name once filled. | Measured on Events, Leaderboard, Problem Statements, Talent Pool, Campus and more | Visible label or `aria-label` on each. |
| 2 | High | Some forms use placeholders as the only label. | Seen on Change Password and Change Organization | Labels above fields. |
| 3 | Medium | Three different date controls: a large blue-outlined picker, a native mm/dd/yyyy field and raw typing. | Seen on New Session and New Opportunity | One picker, dd MMM yyyy, with the time zone shown. |
| 4 | Medium | Dates show as 11/15/2026 on Projects and 15 Nov 2026 on Jobs. | Seen | "15 Nov 2026" everywhere. |
| 5 | Medium | Required and optional are marked three ways: red star, "(optional)", nothing. | Seen | Mark only the optional ones. |
| 6 | Medium | Asking for IDs: skill UUIDs, organisation UUIDs, Discord IDs. | [`rule-form-fields.tsx:117`](../../../src/features/achievements/components/rule-form-fields.tsx#L117) | Search by name and store the ID. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 7 | High | **The shared Combobox isn't accessible** (DS-25). `src/components/ui/combobox.tsx:110-180`; used on Register, Settings › Organization, management forms. Three more hand-rolled user-search dropdowns copy the pattern, with a 150ms `onBlur` that closes the list when tabbing (`simulation-panel.tsx`, `issue-revoke-panel.tsx`, `audit-logs-table.tsx`). | Rebuild on `Popover` + `Command` (cmdk is already a dependency and provides `role="combobox"`/`listbox`/`option`, arrow keys and Escape). Replace the three hand-rolled user pickers with one `UserSearchCombobox`. | Applies to many pages |
| 8 | High | **Touch targets below 44px on mobile** (DS-09). `Button` sizes `sm` (32px) and `default` (36px), `icon` 36px, `icon-sm` 32px; text links ("View all", "Browse", "Full board", "Forgot password?") 16–20px tall | On `pointer: coarse`, make `default` 44px and `icon` 44px (or add hit-area padding). Text links in cards get `py-2`. | Applies to many pages |
| 9 | Medium | **Form labelling and error feedback** (DS-15). The automated check found unlabeled password inputs on Login and Register, an unlabeled Organization Type select, and unlabeled search inputs on μJourney, Events, Leaderboard, Learning Circle and Weekly Twitches. | Always use `FormField` → `FormLabel` → `FormControl` (wires `id`/`htmlFor`/`aria-describedby`); helper text and counters below inputs; field errors via `FormMessage`, with a toast only for non-field errors. This matches the project baseline ("errors are announced next to the field"). | Applies to many pages |

## Components

- **Reuse as they are:** `Form`, `Input`, `Select`, `Combobox`, `CustomDateTimePicker`, `MuidSearchInput`, `SkillSearchInput`, `Textarea`

[Back to the index](../README.md)
