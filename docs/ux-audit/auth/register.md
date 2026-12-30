# Create account

| | |
|---|---|
| **Route** | `/register` |
| **Score today** | 4/10 |
| **How it was checked** | browser: signed out, all four roles up to the final step (nothing was submitted), then compared with the second audit you supplied |
| **Findings** | 2 critical, 5 high, 6 medium, 4 low |

Three hidden steps with no progress indicator, a failure that shows nothing, and an order of operations that can strand a half-made account. This is the first impression for every user, so it earns a redesign.

**Keep:** Role descriptions are helpful, and required-field errors appear next to each field.

**What makes this page its own:** Choosing a role is choosing a character, and the 01–03 path shows how little is left.

## Existing UI

**Step 1 with errors**

![Existing: Create account, step 1 with errors](../assets/existing/flows_register-1-errors.webp)

**Step 2 role**

![Existing: Create account, step 2 role](../assets/existing/flows_register-2-role.webp)

**Step 3 learner**

![Existing: Create account, step 3 learner](../assets/existing/flows_register-3-learner.webp)

**Step 3 mentor**

![Existing: Create account, step 3 mentor](../assets/existing/flows_register-3-mentor.webp)

**Step 3 company**

![Existing: Create account, step 3 company](../assets/existing/flows_register-3-company-1.webp)

**Step 3 enabler**

![Existing: Create account, step 3 enabler](../assets/existing/flows_register-3-enabler.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Create account](../assets/proposed/auth_register.light.webp)

### Dark theme

![Proposed, dark: Create account](../assets/proposed/auth_register.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Failed save | We couldn't save your college | Your account is safe. Try again and we'll continue from here. | Try again |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Critical | If the role list has not loaded, submitting throws an error that an empty `catch` swallows. The button appears to do nothing. | [`register-client.tsx`](../../../src/app/%28auth%29/register/register-client.tsx) | Disable the final step until roles load, and show "We couldn't load roles. Try again" with a retry. |
| 2 | Critical | The account is created first and the college or company afterwards. If the second call fails, a retry reports that the email already exists. | [`register-client.tsx`](../../../src/app/%28auth%29/register/register-client.tsx) | Submit once on the server. Until then, detect the half-made account and continue from the failed step. |
| 3 | High | A used email is only reported at the very end, after all details are typed. | Same file | Check the email when leaving step 1, with a link to sign in. |
| 4 | High | No step count or saved progress. Company sign-up has five more steps nested inside step 3. | Seen | Show "Step 2 of 3". Keep every company field, but show the five groups as one visible list with the optional ones collapsed and marked "you can finish later". |
| 5 | High | Mentor step: "IG Mentor" is preselected yet a Company picker still shows, with a separate "Are you a FREELANCER?" switch above it. | Seen. Also in the second audit (REG-04) | One question with three choices: independent, through a company, freelancer. Show Company only for the second. |
| 6 | Medium | The learner form asks for "I am not a student" as an off switch, a double negative. | Seen. Also in the second audit (REG-03) | "Are you studying right now?" Yes / No. Ask positively: "I'm currently: ◉ Studying ◯ Working ◯ Neither", and drive Organization Type from it. |
| 7 | Medium | The password rule appears only after an error, and the two password fields do not get the red border the others get. | Seen | Show "At least 8 characters" from the start and use one invalid style. |
| 8 | Medium | Year is limited to 2020–2040, shutting out alumni who graduated earlier. | Schema | Allow 1980 onwards. |
| 9 | Low | Copy: "As a Enabler", "Year of Pass", "uLearn community", "Signup with Google". | [`register-role-selection.tsx:88`](../../../src/features/auth/components/register-role-selection.tsx#L88) | "As an Enabler", "Graduation year", "µLearn", "Continue with Google". |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 10 | High | **No progress indicator across the wizard** (REG-01). Steps 1–3 have no "Step x of y". Companies get a 5-step stepper inside step 3, then 2 onboarding steps, about 10 screens with no overall map. | One persistent progress header for the whole signup ("Account · Role · Details · Interests"). Merge the company sub-steps into "Details" with a sub-counter ("Company details 2/5"). | From the second audit |
| 11 | Medium | **The Back control is an unlabeled icon that's easy to miss** (REG-02). Steps 2 and 3 render an icon-only ghost `ArrowLeft` button with no `aria-label` (automated check: unnamed button). Upstream #437 asks for a back button. One exists, but people don't see it. | A text button "← Back" next to the primary action at the bottom ("Back · Continue"), with `aria-label` when icon-only. Reference #437 when fixing. | From the second audit |
| 12 | Medium | **Company POCs face a 5-step form before they have an account** (REG-05). Basic info, Legal, Details, Culture and Media are all asked up front. Only name, description and a registration-document link are required. The rest (culture text, perks, tech stack, workplace photos) are profile-polish fields. | Sign up with the 3 required fields only, then show a "Complete your company profile" checklist on the company home (see [Company home](../company/overview.md) HOME-08). | From the second audit |
| 13 | Low | **Copy errors and placeholder-only rules** (REG-06). "the uLearn community" (Enabler card; should be μLearn); "As a Enabler, we need…" (should be "an"); "A concise elevator pitch under 150 words" lives only in a placeholder ([DS-15](../shared/forms.md)); the Year of Pass example "e.g., 2025" is already in the past. | Fix the copy. Move limits to helper text with a live counter. Use a year `Select` (current year − 1 … + 6). | From the second audit |
| 14 | Low | **Emoji as role icons** (REG-07). 🎓 👨‍🏫 🤝 🏢 render differently per OS and don't match the lucide icons used in the app ([DS-12](../shared/design-direction.md)). | Lucide `GraduationCap`, `Presentation`, `Handshake`, `Building2` in a 40px tinted square. | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 15 | High | **Combobox options aren't operable by keyboard or screen reader** (REG-B1). The list is a `div` of `button`s with no `combobox`/`listbox`/`option` roles, no `aria-expanded` and no arrow-key handling (`combobox.tsx:110-180`). | Arrow keys move through options; Enter selects; screen readers announce "listbox, 1 option". | The cited code is unchanged |
| 16 | Medium | **No submit feedback on the last company step (possible double submission)** (REG-B2). After "Complete Registration" on company step 5 the page stayed on the same form for over 2 seconds with no visible change while two requests (`/register/` then `/company/register/`) ran in sequence. A second click was possible during that window. | The button shows a spinner and disables until navigation. | Needs checking |
| 17 | Low | **Page title repeats the brand** (REG-B3). "Create Account \| μLearn \| μLearn" ([DS-22](../shared/app-shell.md)). | Not specified in the second audit | From the second audit |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Split layout. The company step 1 is taller than the viewport (964px), so the Next button sits below the fold. |
| Tablet 768×1024 | Single column. Fine. |
| Mobile 390×844 | Single column. The role cards' long descriptions make step 2 about 1.5 screens tall. |

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| Password and confirm-password inputs aren't linked to labels; the two visibility toggles are unnamed | Automated check | High | Same fix as LOGIN-A1/A2 |
| The Combobox has no ARIA and no keyboard support | REG-B1 | High | Rebuild on `cmdk` `Command` inside `Popover` (already in the repo: `src/components/ui/command.tsx`) |
| Switches ("I am not a student", "Are you a FREELANCER?") have no accessible name | Automated check: unnamed `button.peer` | High | `aria-labelledby` pointing at the visible text |
| Role cards: selection is shown only by a black fill and a check icon; is `aria-pressed`/radio semantics present? | `option-card.tsx` | Medium | Use `role="radiogroup"` and `role="radio"` with `aria-checked` |
| Organization Type select isn't associated with its label | Automated check | Medium | `htmlFor`/`id` |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| College and department pickers | Searchable; falls back to a free-text college | Keep. Add "My college isn't listed" as the last option every time |

**Drawn above:** Step 1: Account; Details for a learner; Details for a mentor; Details for a company; Register as a mentor; Register a company.

## Table, modal, sheet or page?

**Page** with steps. The company form is too long for a dialog.

## Data and images kept

Nothing is removed. Full name, email, password, confirm password, Google sign-up; four roles with their descriptions; learner: not-a-student switch, organisation type, college, department, year; mentor: freelancer, IG or company mentor, company; enabler: college; company: all five groups of fields.

## Field check

49 of the 60 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built:** Select your role to continue; Onsite; Software & Technology; Financial Services & Fintech; Healthcare & Life Sciences; Education & EdTech; Manufacturing & Industrial; Consulting & Professional Services; Media & Entertainment; Telecommunications; Other.

## Components

- **Reuse as they are:** `OptionCard`, `StepperHeader`, `Form`, `Input`, `Combobox`, `Select`, `Button`, `Alert`
- **New shared component:** `PasswordInput` (see the [component guide](../shared/component-guide.md))

[Back to the index](../README.md)
