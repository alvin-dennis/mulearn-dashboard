# Achievement rules

| | |
|---|---|
| **Route** | `/dashboard/management/manage-achievements/rules` |
| **Score today** | 4/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 critical, 1 high, 6 medium, 4 low |

Powerful, but it asks for skill IDs and exact event names, so a typo makes a rule that never fires.

**What makes this page its own:** Rules read like sentences you could say out loud, not like a database row.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Achievement rules, laptop](../assets/existing/code_management_achievements-rules.webp)

**Phone**

![Existing: Achievement rules, phone](../assets/existing/code_management_achievements-rules-phone.webp)

**Dialog: Activate Rule**

![Existing: Achievement rules, dialog: activate rule](../assets/existing/code_management_achievements-rules.modal-activate.webp)

**Dialog: Create Rule**

![Existing: Achievement rules, dialog: create rule](../assets/existing/code_management_achievements-rules.modal-create-rule.webp)

**Dialog: Deactivate Rule**

![Existing: Achievement rules, dialog: deactivate rule](../assets/existing/code_management_achievements-rules.modal-deactivate.webp)

**Dialog: Edit Rule**

![Existing: Achievement rules, dialog: edit rule](../assets/existing/code_management_achievements-rules.modal-edit.webp)

**Dialog: Rule details**

![Existing: Achievement rules, dialog: rule details](../assets/existing/code_management_achievements-rules.modal-view-details.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Achievement rules](../assets/proposed/management_achievements-rules.light.webp)

### Dark theme

![Proposed, dark: Achievement rules](../assets/proposed/management_achievements-rules.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No rules yet | Without a rule, a badge can only be issued by hand. | New rule |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Critical | "Skill ID" expects a UUID. | [`rule-form-fields.tsx:117`](../../../src/features/achievements/components/rule-form-fields.tsx#L117). Also in the second audit (MGT-ACH-RULES-03) | `SkillSearchInput`, which already exists. Replace with the shared `Combobox` fed by the skills list (Manage Skills already loads it); store the id, show the name. |
| 2 | High | "Event Name" must match exactly. | [`rule-form-fields.tsx:296`](../../../src/features/achievements/components/rule-form-fields.tsx#L296) | Pick the event from a list. |
| 3 | Medium | Conditions are shorthand, with part of an ID for the interest group: "IG karma ≥ 500 (3f2a…)". | [`rules-table.tsx:47`](../../../src/features/achievements/components/rules-table.tsx#L47) | "Earn 500 karma in Web Development". |
| 4 | Medium | No way to test from here. | [`rules-table.tsx`](../../../src/features/achievements/components/rules-table.tsx) | A Simulate action on the row. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 5 | Medium | **No page `h1`, no way back** (MGT-ACH-RULES-01). Page renders only `<RulesTable />` ([`page.tsx:13-17`](../../../src/app/%28dashboard%29/dashboard/management/manage-achievements/rules/page.tsx#L13)); title is `<h2>` ([`rules-table.tsx:246`](../../../src/features/achievements/components/rules-table.tsx#L246)); no back link. Admins usually go Rules → Simulate to test a rule, which is two navigations via the hub. | Module tab shell from MGT-ACH-01; at minimum a `PageHeader` with back link, plus a "Test in Simulate" link in the rule detail dialog. | The cited code is unchanged |
| 6 | Medium | **Rule type and conditions shown as machine values** (MGT-ACH-RULES-02). Rule type badge prints the raw key (`ig_karma`, `task_completion`) ([`rules-table.tsx:127`](../../../src/features/achievements/components/rules-table.tsx#L127)) although the form has human labels (`RULE_TYPES[].label`, [`rule-form-dialog.tsx:498-501`](../../../src/features/achievements/components/rule-form-dialog.tsx#L498)). Conditions show the first 8 chars of a UUID — "IG karma ≥ 500 (3f9c1a2b…)" ([`rules-table.tsx:45-54`](../../../src/features/achievements/components/rules-table.tsx#L45)) — instead of the interest-group / skill name. Unknown types fall back to the first 60 chars of raw JSON (line 65). | Map `rule_type` through the same `RULE_TYPES` labels ("IG karma", "Task completion"). Resolve `ig_id` via the already-loaded `useInterestGroupsList` and render "Web Dev IG · ≥ 500 karma". For skills, show the skill name (needs a lookup; see RULES-03). | The cited code is unchanged |
| 7 | Medium | **Custom-rule editor: placeholder-only inputs, unlabelled delete, button inside a label** (MGT-ACH-RULES-04). Each condition row is two `Input`s with placeholders "key"/"value" only and a `<button>` containing only a `Trash2` icon, no `aria-label` ([`rule-form-fields.tsx:415-439`](../../../src/features/achievements/components/rule-form-fields.tsx#L415)). The "+ Add field" `<button>` is nested inside a `<Label>` (lines 400-408), so the label's accessible name becomes "Conditions + Add field" and clicking the word "Conditions" triggers the button. "Custom Rule Type Name" is a `<Label>` without `htmlFor` (391-396). The error for an empty custom name is set on `rule_type` ([`rule-form-dialog.tsx:260-264`](../../../src/features/achievements/components/rule-form-dialog.tsx#L260)) so it appears under the Rule Type select, not the empty field. Values are type-coerced silently ("1" → number, "true" → boolean, lines 384-401) with no hint. | `aria-label="Condition {n} key"` / `"Condition {n} value"`, `aria-label="Remove condition {n}"` on a `Button variant="ghost" size="icon"`; move "+ Add field" out of the `Label` as a `Button variant="link" size="sm"`; add `htmlFor`; set the error on a dedicated field; add helper text "Numbers and true/false are saved as such." | The cited code is unchanged |
| 8 | Medium | **Failed load looks like "no rules"** (MGT-ACH-RULES-07). Only `data`/`isLoading` read from `useRules()` ([`rules-table.tsx:73`](../../../src/features/achievements/components/rules-table.tsx#L73)); errors fall through to "No data to display" ([DS-11](../shared/states.md)). | `InlineErrorFallback` with Retry on `isError`. | The cited code is unchanged |
| 9 | Low | **Activating a rule needs a confirmation it doesn't need** (MGT-ACH-RULES-05). Both Activate and Deactivate open `ConfirmDialog` ([`rules-table.tsx:375-396`](../../../src/features/achievements/components/rules-table.tsx#L375)). Activation is the expected, reversible action. | Activate immediately with a success toast that offers "Undo"; keep the confirmation for Deactivate (it stops future unlocks). | The cited code is unchanged |
| 10 | Low | **Search unlabelled; toolbar doesn't wrap on mobile** (MGT-ACH-RULES-06). Search `Input` has only a placeholder ([`rules-table.tsx:253-258`](../../../src/features/achievements/components/rules-table.tsx#L253)). The toolbar is `flex items-center justify-between` without `flex-wrap` (line 252), so at 390px the "Search rules by achievement or type..." field is squeezed next to "Create Rule" and the placeholder truncates. | `aria-label="Search rules"`; `flex flex-col-reverse gap-3 sm:flex-row` with Create full-width on mobile (match the List page). Add a Status filter (All / Active / Inactive). | The cited code is unchanged |
| 11 | Low | **Detail dialog leads with a raw UUID; locked achievement field unexplained** (MGT-ACH-RULES-08). The detail dialog's subtitle is the rule's UUID in mono ([`rules-table.tsx:314-316`](../../../src/features/achievements/components/rules-table.tsx#L314)); all values render `font-mono` (line 362). In the edit form the Achievement select is `disabled` with no hint why ([`rule-form-dialog.tsx:448`](../../../src/features/achievements/components/rule-form-dialog.tsx#L448)). | Move the ID to a small "Copy rule ID" button at the bottom; use mono only for IDs. Add `FormDescription` "A rule can't be moved to another achievement; create a new rule instead." | The cited code is unchanged |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 12 | Low | **"Achievement" column sort button does nothing** (MGT-ACH-RULES-B1). The column is declared `isSortable: true` ([`rules-table.tsx:34`](../../../src/features/achievements/components/rules-table.tsx#L34)) so `THead` renders a sort button, but `onIconClick={() => {}}` (line 286) — a dead control. | Rows sort by achievement name. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Fits. |
| Tablet 768×1024 | `min-w-[800px]` inside `Card` padding forces horizontal scroll with hidden scrollbar ([DS-01](../shared/design-direction.md), [`rules-table.tsx:271-272`](../../../src/features/achievements/components/rules-table.tsx#L271)). |
| Mobile 390×844 | Cramped toolbar (RULES-06); 6 columns + 3 icon actions in an 800px table, actions off-screen ([DS-14](../shared/tables.md)). Recommend row cards: achievement name + status chip; "IG karma · Web Dev ≥ 500" below; `⋯` menu with View / Edit / Activate-Deactivate. Detail dialog has `max-h-[80vh] overflow-y-auto` (good); `dt w-28` labels are fine. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Custom condition inputs/delete unlabelled; button inside label | [`rule-form-fields.tsx:400-439`](../../../src/features/achievements/components/rule-form-fields.tsx#L400) | Medium | `aria-label`s, move button |
| Search unlabelled | [`rules-table.tsx:253`](../../../src/features/achievements/components/rules-table.tsx#L253) | Low | `aria-label` |
| Status "Active" badge uses tinted success text ([DS-05](../shared/buttons-and-colour.md)) | [`rules-table.tsx:143`](../../../src/features/achievements/components/rules-table.tsx#L143) | Medium | Darker text token |
| Icon actions have `sr-only` labels + tooltips | [`rules-table.tsx:159-236`](../../../src/features/achievements/components/rules-table.tsx#L159) | — | Good |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Create / Edit rule | Fields by type | Sheet with a sentence preview |

**Drawn above:** New rule; Rule types and their fields; Rule Detail: Web Builder; Activate Rule?; Custom rule.

## Table, modal, sheet or page?

Paged **table** with rules as sentences. Create and edit in a **sheet**.

## Data and images kept

Nothing is removed. Achievement, Rule Type, Conditions, Version, Status; per rule type: interest group, karma, skill, tasks, streak, milestone, event, attendance, hashtag, custom name.

## Field check

21 of the 23 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** View details; Skill ID.

## Components

- **Reuse as they are:** `Table`, `Badge`, `Sheet`, `SkillSearchInput`, `Combobox`, `ConfirmDialog`
- **New shared component:** `RuleSentence` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
