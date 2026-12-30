# Intern teams

| | |
|---|---|
| **Route** | `/dashboard/management/manage-interns/teams` |
| **Score today** | 6/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 high, 5 medium, 3 low |

Clear team cards with careful rules: a team with members can't be deactivated. It lacks a failure state.

**Keep:** The confirmation text, which explains exactly what deactivating does.

**What makes this page its own:** Teams look like teams: a Lead on top, faces below, and how many are active right now.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Intern teams, laptop](../assets/existing/code_management_interns-teams.webp)

**Phone**

![Existing: Intern teams, phone](../assets/existing/code_management_interns-teams-phone.webp)

**Dialog: Activate team?**

![Existing: Intern teams, dialog: activate team?](../assets/existing/code_management_interns-teams.modal-activate.webp)

**Dialog: Edit Team**

![Existing: Intern teams, dialog: edit team](../assets/existing/code_management_interns-teams.modal-edit-team.webp)

**Dialog: New Team**

![Existing: Intern teams, dialog: new team](../assets/existing/code_management_interns-teams.modal-new-team.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Intern teams](../assets/proposed/management_interns-teams.light.webp)

### Dark theme

![Proposed, dark: Intern teams](../assets/proposed/management_interns-teams.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Empty | No teams yet | Group interns so Leads can review their work. | New team |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | A failed load says "No teams found." | [`teams-client.tsx:215`](../../../src/app/%28dashboard%29/dashboard/management/manage-interns/teams/teams-client.tsx#L215) | `QueryErrorState`. |
| 2 | Medium | You learn that a team with members can't be deactivated only after clicking. | [`teams-client.tsx:271`](../../../src/app/%28dashboard%29/dashboard/management/manage-interns/teams/teams-client.tsx#L271). Also in the second audit (MGT-INT-TEAMS-02) | Disable the action and say "Move 6 members first". |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 3 | Medium | **Ad-hoc header (`h2`, large icon) and no way back to Manage Interns** (MGT-INT-TEAMS-01). `<h2 className="text-2xl …"><Users className="w-10 h-10"/>Teams</h2>` with italic tagline (`teams-client.tsx:139-147`); no `h1`, no `PageHeader` ([DS-03](../shared/design-direction.md)), no back link/breadcrumb. | `PageHeader title="Intern teams" action={isAdmin && <Button>New team</Button>}` plus the shared intern sub-nav (MGT-INT-02). | The cited code is unchanged |
| 4 | Medium | **Solid red "Deactivate" on every active card for a reversible action** (MGT-INT-TEAMS-03). `variant={team.is_active ? "destructive" : "default"}` (`:267`) puts a filled red button on every active team, while the confirm dialog itself uses `variant="warning"` (`:410`) and describes a reversible change. The destructive variant's text colour token is undefined ([DS-06](../shared/buttons-and-colour.md)). | Use `variant="outline"` (or a `Switch` labelled "Active" with `aria-label="Active: {team}"`) and keep the confirm dialog as the safeguard. | From the second audit |
| 5 | Medium | **Edit icon button and Sort select have no accessible name** (MGT-INT-TEAMS-04). Edit is `<Button size="icon-sm" title="Edit team">` with only an icon (`:256-263`); the sort `SelectTrigger` has no label (`:180-182`); search is placeholder-only (`:163-171`, [DS-15](../shared/forms.md)). | `aria-label={\`Edit ${team.name}\`}` (or `RowActionButton`), `aria-label="Sort teams"`, `aria-label="Search teams"`. | From the second audit |
| 6 | Low | **Form shows one error at a time, not tied to fields; spinner-only Save** (MGT-INT-TEAMS-05). `teamSchema` errors are reduced to the first message in a single paragraph below the form (`:113-116`, `:379-383`), not linked via `aria-describedby`; no required markers on Name/Code; Save becomes an icon-only spinner while saving (`:393`). | RHF + `FormMessage` per field, `*` on required fields, button text "Saving…" next to the spinner. | From the second audit |
| 7 | Low | **Intern Leads get a list toolbar for a single team** (MGT-INT-TEAMS-06). For non-admins the subtitle is "Your team. You can edit its description." (`:144-146`) yet the search box and sort select still render (`:160-190`). | Hide the toolbar when `!isAdmin`; render the lead's team as a single detail card with an inline "Edit description" button. | From the second audit |
| 8 | Low | **Status and lead chips rely on low-contrast colour; plain empty state** (MGT-INT-TEAMS-07). Active/Inactive chips are `text-success` / `text-destructive` outline badges (`:238-252`); lead chips `text-warning` (`:302-310`) with MUID only in `title` ([DS-05](../shared/buttons-and-colour.md)). Empty state is a bare "No teams found." paragraph with no action (`:215-218`, [DS-11](../shared/states.md)). | Accessible badge variants; `StateDisplay` with "Create your first team" CTA for admins. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 9 | Medium | **Team list API errors show "No teams found."** (MGT-INT-TEAMS-B1). Only `data`/`isLoading` are read (`teams-client.tsx:66`); the empty branch (`:215-218`) renders, telling admins there are no teams ([DS-11](../shared/states.md)). | Error state with retry. | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | 3-column card grid, toolbar one row. Good. |
| Tablet 768×1024 | 2 columns; toolbar row with fixed `w-40` sort select. Good. |
| Mobile 390×844 | 1 column; header action and toolbar stack. Card header row (name + Edit + Deactivate) can squeeze long names (`truncate` handles it). Buttons are `sm`/`icon-sm` (< 44 px, [DS-09](../shared/forms.md)). |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| New / Edit team | Name, code, description | Keep |
| Deactivate / Activate | Clear confirmation | Keep |

**Drawn above:** Edit team; Deactivate Media?.

## Table, modal, sheet or page?

**Cards**, paged. Create and edit in a **dialog**: three fields.

## Data and images kept

Nothing is removed. Name, code, description, Leads with photos, members, active members, active or deactivated with date; create, edit, deactivate, reactivate, delete; search by name or code.

## Field check

6 of the 6 labels found in this page's code appear word for word in the design above.

## Components

- **Reuse as they are:** `Table`, `SearchBar`, `Badge`, `Checkbox`, `Dialog`, `ConfirmDialog`, `QueryErrorState`

[Back to the index](../README.md)
