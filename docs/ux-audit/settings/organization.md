# Change organization

| | |
|---|---|
| **Route** | `/dashboard/settings/organization` |
| **Score today** | 4/10 |
| **How it was checked** | browser: enabler, then compared with the second audit you supplied |
| **Findings** | 3 high, 4 medium, 3 low |

Asks people to change their campus without showing the current one.

**What makes this page its own:** You see where you are and where you're going side by side before anything changes.

## Existing UI

**Page**

![Existing: Change organization, page](../assets/existing/enabler_settings_organization.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Change organization](../assets/proposed/settings_organization.light.webp)

### Dark theme

![Proposed, dark: Change organization](../assets/proposed/settings_organization.dark.webp)

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | The current college is not shown. | Seen. Also in the second audit (SET-ORG-02) | "You're in St. Josephs College (SJC)" above the form. Add a "Current: <College> · <Department> · <Year>" summary line under the h1. Prefill the form from profile/user-info and pass `selectedLabel` to `Combobox` (it already supports this, combobox.tsx:33, :64-66). |
| 2 | High | Nothing explains the effect on karma, rank or circles. | Seen | One sentence before the button, from the real rule. |
| 3 | Medium | Centred floating card with no back link. | Seen. Also in the second audit (SET-ORG-04) | Same frame as the other settings. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **All three fields have no visible or accessible label** (SET-ORG-01). The college and department comboboxes are labelled only by `placeholder` (client.tsx:70, :91), and so is graduation year (client.tsx:108). No `<Label>`, `aria-label` or `FormLabel` is used anywhere. The shared `Combobox` renders a bare `<Input>` with no label prop (combobox.tsx:112-131). | Use the project's `Form`/`FormField`/`FormLabel`/`FormMessage` pattern. Add visible labels "College", "Department" and "Graduation year (optional)". Add a `label`/`aria-labelledby` pass-through prop to `Combobox` so every caller benefits. | From the second audit |
| 5 | Medium | **Four different names for one page** (SET-ORG-03). The settings hub card calls it "Campus" with the text "Change your campus details." (settings/page.tsx:56-58). The tab title is "Organization Settings" (page.tsx:7). The h1 is "Change Organization" (client.tsx:53) and the subtitle says "college details" (client.tsx:55). The button repeats "Change Organization" (client.tsx:128). | Use one name. Set the h1 and tab title to "Campus details" and the subtitle to "Update the college, department and graduation year shown on your profile." Rename the button to "Save campus details". | From the second audit |
| 6 | Medium | **Errors from the server appear only as toasts** (SET-ORG-07). Validation errors render inline (client.tsx:74-78), but backend errors such as an invalid department for the chosen college show only `toast.error(msg)` (use-change-organization.ts:20, :29-33). | Map `res.message` field errors to `setError(field, …)`. Show a general failure in an inline `Alert` above the button as well as the toast. | From the second audit |
| 7 | Low | **Graduation year field looks different from the other two fields** (SET-ORG-05). The comboboxes are `h-12 rounded-xl bg-muted/50` (combobox.tsx:128-129). The year field is a plain `Input` with a stray `pr-10` (client.tsx:109). | Give the year field the same `h-12 rounded-xl bg-muted/50` classes, or better, a `Select` of plausible years (current year −10 … +6) so users don't have to type. | From the second audit |
| 8 | Low | **Decorative gradient and glow on the submit button** (SET-ORG-06). The full-width pill button has a blue gradient and a coloured glow shadow (from the default Button styling). | Use the flat primary button. Right-align it at its natural width on desktop and make it full width only below `sm`. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 9 | Medium | **Graduation year is optional in the schema but required in the HTML** (SET-ORG-B1). The input has a native `required` attribute (client.tsx:116), so the browser blocks submission with its own tooltip and the zod rules never run. Users who don't have a graduation year can't save. | The form submits, because the schema marks `graduation_year` as `.optional()` (settings.schema.ts:80-85). | From the second audit |
| 10 | Low | **A rejected mutation becomes an unhandled promise rejection** (SET-ORG-B2). `onSubmit` awaits `mutateAsync` without try/catch (client.tsx:39-42). `onError` shows the toast, but `mutateAsync` still rejects, and react-hook-form re-throws it as an uncaught error in the console. The UI recovers because `isPending` resets. Use `mutate(values, { onSuccess })` or wrap it in try/catch. | The error toast appears and nothing else happens. | Needs checking |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Confirmed: the form works but sits in a mostly blank, vertically centred area (SET-ORG-04). |
| Tablet 768×1024 | From source: `max-w-xl w-full px-4` (client.tsx:50-51), so the layout holds. `min-h-screen` adds even more blank space on tall screens. |
| Mobile 390×844 | From source: `px-6 py-12` inside `px-4` leaves about 310px for the fields, which is fine. The combobox dropdown is `absolute` with `max-h-75` (combobox.tsx:143-144) and may run past the bottom of the viewport when the on-screen keyboard is open. Not verified. |

Recommended: top-align the form, remove `min-h-screen`, and keep full-width buttons only below `sm`.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| `Combobox` has no combobox ARIA: no `role="combobox"`, `aria-expanded`, `aria-controls` or `role="listbox"/"option"`, no arrow-key navigation, and no Escape to close (it closes only on outside mousedown) | combobox.tsx:89-107, :112-131, :172-191 | High | Rebuild on the shadcn `Command` + `Popover` pattern (cmdk gives listbox semantics and arrow-key handling) |
| Loading state "Searching..." isn't announced | combobox.tsx:145-148 | Low | `role="status" aria-live="polite"` |
| Button touch target `h-9` ([DS-09](../shared/forms.md)), glow ([DS-13](../shared/design-direction.md)) | screenshot | Low | See DS refs |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Confirm change | None today | `ConfirmDialog`, variant "warning" |

**Drawn above:** Move to Spice Coast University?.

## Table, modal, sheet or page?

Short form on a page, with a **confirm dialog** because it changes leaderboards.

## Data and images kept

Nothing is removed. College, department and graduation fields; submit.

## Field check

2 of the 3 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Please select your college details.

## Components

- **Reuse as they are:** `PageHeader`, `Card`, `Combobox`, `ConfirmDialog`, `Alert`

[Back to the index](../README.md)
