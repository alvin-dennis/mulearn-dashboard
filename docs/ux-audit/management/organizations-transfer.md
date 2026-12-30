# Transfer organization

| | |
|---|---|
| **Route** | `/dashboard/management/organizations/transfer` |
| **Score today** | 4/10 |
| **How it was checked** | Code, and the real page drawn from that code with invented data, then compared with the second audit you supplied |
| **Findings** | 1 critical, 3 high, 4 medium, 3 low |

One of the riskiest actions in the product asks an admin to paste a database ID.

**Keep:** The final checkbox that must be ticked before transferring.

**What makes this page its own:** From and To face each other with an arrow between them, and the count of people sits on the red button.

## Existing UI

None of the supplied logins opens this page. These pictures show the real page: today's code, run in a separate copy with invented data. It was not checked with a real account or real records.

**Laptop**

![Existing: Transfer organization, laptop](../assets/existing/code_management_organizations-transfer.webp)

**Phone**

![Existing: Transfer organization, phone](../assets/existing/code_management_organizations-transfer-phone.webp)

**Tab: full merge**

![Existing: Transfer organization, tab: full merge](../assets/existing/code_management_organizations-transfer.tab-full-merge.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Transfer organization](../assets/proposed/management_organizations-transfer.light.webp)

### Dark theme

![Proposed, dark: Transfer organization](../assets/proposed/management_organizations-transfer.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Nothing to move | No records will be affected | The source has no people, events or circles. | Choose another |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Critical | Source is typed as a code and destination as a UUID. | [`transfer-view.tsx:135`](../../../src/features/organizations/components/transfer/transfer-view.tsx#L135). Also in the second audit (MGT-ORG-XFER-02) | Search both by name; keep code and ID as small print. Same org `Combobox` for both sides; preview header "Merge **A (CODE)** into **B (CODE)**" with both names. |
| 2 | High | The preview shows database terms: "UserOrganizationLink", "OneToOne". | [`transfer-view.tsx:112`](../../../src/features/organizations/components/transfer/transfer-view.tsx#L112) | "142 members, 3 events, 9 learning circles". |
| 3 | High | From and To are not shown side by side before the final click. | [`transfer-view.tsx:320`](../../../src/features/organizations/components/transfer/transfer-view.tsx#L320) | A summary sentence with both names. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 4 | High | **"Transfer & Delete Source" runs immediately from two free-text codes** (MGT-ORG-XFER-01). The Simple Transfer form has two `Input`s for codes (`transfer-view.tsx:131-157`) and a submit that calls the API directly (`:95-103`, `:160-169`). No lookup to confirm the codes resolve to the intended organizations, no member counts, no confirmation dialog — although the card itself says the source "will be permanently deleted … cannot be undone" (`:117-126`). | Replace both inputs with the org `Combobox` (search by name/code, showing type, district and member count); show a summary "Move 214 members from A to B, then delete A"; require a `ConfirmDialog` where the admin types the source code to enable "Transfer and delete". | The cited code is unchanged |
| 5 | Medium | **Raw Markdown asterisks in the critical warnings** (MGT-ORG-XFER-03). JSX strings contain `**permanently deleted**` (`:122-123`) and `**{previewData.source_org}**` (`:245`); React renders the asterisks literally. | `<strong>permanently deleted</strong>`, `<strong>{source_org}</strong>`. | From the second audit |
| 6 | Medium | **Developer jargon throughout (model names, OneToOne, Repoint)** (MGT-ORG-XFER-04). "Transfers all UserOrganizationLink records" (`:112-113`); preview columns "Model / Field Name / Affected Count / Action" with values like `UserOrganizationLink` / `org_id` in monospace and actions "Delete Conflicted" / "Repoint/Update" (`:258-289`); "Conflicted OneToOne fields will be deleted" (`:303-305`). | Map models to plain labels ("Member links", "Campus leads", "Events"), show "214 members will move · 3 duplicate records will be removed", and keep technical names in a collapsible "Technical details". | From the second audit |
| 7 | Medium | **Unclear choice between "Simple Transfer" and "Full Merge"** (MGT-ORG-XFER-05). Two tabs (`:60-63`) with one-line descriptions; both delete the source, only one previews. Nothing says when to choose which. The hub card calls this "Handle ownership transfers" (see MGT-ORG-01). | Single guided flow: pick source + destination → preview → choose "Move members only" or "Merge everything" with a comparison of what each keeps/deletes → confirm. | From the second audit |
| 8 | Medium | **No `h1`, no back link, title differs from hub** (MGT-ORG-XFER-06). "Organization Transfer & Merge" via `CardTitle` `div` (`:45-47`); metadata "Organization Transfer \| Management" (`page.tsx:6`); no breadcrumb. | `PageHeader title="Transfer & merge organizations"` + breadcrumb. | From the second audit |
| 9 | Low | **Toast-only validation; conflicting text colours; raw amber chip** (MGT-ORG-XFER-07). Merge inputs are `required` but empty values produce toasts (`:196-203`) ([DS-15](../shared/forms.md)); warning text has both `text-muted-foreground` and `text-destructive/90` (`:121`, `:302`); "Repoint/Update" chip uses `bg-amber-500/10 text-amber-600` (`:283`, [DS-08](../shared/design-direction.md)). | RHF + `FormMessage`; one text colour; `Badge variant="warning"`. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 10 | Low | **Merge form keeps the deleted source code after success** (MGT-ORG-XFER-B1). `handleReset` only resets step and checkbox (`transfer-view.tsx:230-233`); `sourceCode`/`destId` stay filled, inviting a second preview of a deleted org. | Form cleared (source no longer exists). | The cited code is unchanged |
| 11 | Low | **Preview table rows keyed by `field_name` only** (MGT-ORG-XFER-B2). `key={item.field_name}` (`:268`) duplicates keys; React may reuse/drop rows on re-render. - Fix: `key={\`${item.model}.${item.field_name}\`}`. | One row per model/field. | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Centred `max-w-4xl`, two-column code inputs. Fine. |
| Tablet 768×1024 | Fine. |
| Mobile 390×844 | Inputs stack; preview table (4 columns, monospace model names) likely overflows inside `overflow-hidden` wrapper (`:256`) — content may be clipped rather than scroll. Needs verification. Footer buttons side by side with long labels ("Execute Merge & Delete Source") may wrap awkwardly. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Form errors (Simple Transfer) not linked to inputs | `:138-156` | Low | `aria-describedby` |
| Positive: labelled inputs; checkbox has a real `<label htmlFor>` | `:132`, `:316-321` | — | Keep |

## Modals and sheets

**Drawn above:** Merge HIT-OLD into HIT?.

## Table, modal, sheet or page?

Page with three visible steps. The final step uses `ConfirmDialog`.

## Data and images kept

Nothing is removed. Simple Transfer and Full Merge; source code, destination, preview of affected records (model, field name, count), irreversible confirmation.

## Field check

13 of the 15 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Merge Preview Impact Summary.

## Components

- **Reuse as they are:** `StepperHeader`, `Combobox`, `Alert`, `Checkbox`, `ConfirmDialog`

[Back to the index](../README.md)
