# My profile

| | |
|---|---|
| **Route** | `/dashboard/profile` |
| **Score today** | 6/10 |
| **How it was checked** | browser: learner and mentor, all six tabs and four dialogs, then compared with the second audit you supplied |
| **Findings** | 4 high, 8 medium, 4 low |

The campus banner gives this page the most personality in the product. A fixed banner covers its content, and sharing is awkward.

**Keep:** The banner art, the tab set, the achievements filter and the profile switches.

**What makes this page its own:** Your face and level badge sit on the campus scene, and a year of activity reads at a glance.

## Existing UI

**Page**

![Existing: My profile, page](../assets/existing/student_profile.webp)

**Achievements**

![Existing: My profile, achievements](../assets/existing/flows_profile-tab-achievements.webp)

**Mu voyage**

![Existing: My profile, mu voyage](../assets/existing/flows_profile-tab-mu-voyage.webp)

**Share dialog**

![Existing: My profile, share dialog](../assets/existing/mentor_profile.modal1.webp)

**Edit dialog**

![Existing: My profile, edit dialog](../assets/existing/mentor_profile.modal2.webp)

## Proposed UI

Laptop on the left, phone on the right, dialogs and sheets below. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: My profile](../assets/proposed/learner_profile.light.webp)

### Dark theme

![Proposed, dark: My profile](../assets/proposed/learner_profile.dark.webp)

## Other states

The design above always shows real content. These are the empty, private, locked and error versions of the same page. They use the layout in the [states gallery](../shared/states.md).

| State | Heading | Text | Button |
|---|---|---|---|
| Private profile | Only you can see this profile | Turn on Public Profile to share it. | Make public |
| Discord not linked | Connect Discord | You submit tasks there, so karma can't reach you until it's linked. | Connect Discord |

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | The "Connect Discord" bar is fixed, cannot be dismissed and hides text on every tab and most of a phone screen. | [`connect-banner.tsx`](../../../src/components/dashboard/connect-banner.tsx); seen | Show it once as an alert at the top with "Not now". |
| 2 | High | Three profile switches have no name for screen readers. | Measured | Tie each switch to its label. |
| 3 | High | Share says the profile is private in text at 2.10:1 and tells people to scroll to change it. | [`share-profile-modal.tsx`](../../../src/features/profile/components/share-profile-modal.tsx); measured | Put the Public profile switch inside the dialog. |
| 4 | Medium | A new account shows Grit 100/100 "On Fire" beside 0 karma and level 1. | Seen. Also in the second audit (PROF-04) | Explain the score, or show "Starts after your first task". For 0 karma show rank as "Unranked — earn karma to get a rank"; for no activity show grit as "Not started" instead of a full green ring; never render "#-". Shrink stat cards to ~96px (they are ~210px for one value). |
| 5 | Medium | Edit Profile uses centred capital headings, "None" as a value and a native date field next to custom selects. | [`edit-profile-modal.tsx`](../../../src/features/profile/components/edit-profile-modal.tsx) | Left headings, empty selects say "Choose", one date style. |
| 6 | Medium | Account Settings repeats the Settings page (password, sign out, delete). | [`account-settings-modal.tsx`](../../../src/features/profile/components/account-settings-modal.tsx) | Link to Settings. |
| 7 | Low | Heatmap month labels overlap. | Seen. Also in the second audit (PROF-07) | Show every second month on narrow widths. Skip a label when it is < 3 weeks from the previous one; clip-safe right padding. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 8 | High | **Fixed "Complete your setup" bar covers profile content and cannot be dismissed** (PROF-01). `ConnectAccountsBanner` is `fixed inset-x-0 bottom-4 z-50` with no close button, shown on `/dashboard/profile` whenever `exist_in_guild !== true` and `company == null` ([`connect-banner.tsx:24-47`](../../../src/components/dashboard/connect-banner.tsx#L24)). On mobile it is a ~140px card over the bottom of the viewport. | Make it an inline, dismissible `Alert` at the top of the content ("Connect Discord to earn karma for tasks" + "Connect" + "Not now"), remember dismissal, and hide it for Company/Enabler roles. If it stays floating, add `pb-32` to the page so it never covers the last content. | The cited code is unchanged |
| 9 | Medium | **On mobile, the tabs and activity are pushed below every sidebar card** (PROF-02). The sidebar column is first in the DOM and only reordered at `lg` (`lg:order-2`, [`profile-client.tsx:307`](../../../src/app/%28dashboard%29/dashboard/profile/profile-client.tsx#L307)). | Order on mobile: banner → compact 2×2 stats → tabs → sidebar cards. Move privacy toggles into Settings or a collapsed "Profile settings" disclosure. | The cited code is unchanged |
| 10 | Medium | **Name (the page h1) truncates to "UX Audi…" on tablet** (PROF-03). The `h1` has `truncate` and shares a row with Share/Edit buttons ([`profile-header.tsx:273`](../../../src/features/profile/components/profile-header.tsx#L273)). | Allow two lines (`line-clamp-2`), move Share/Edit below the identity block under `md`, and give the text a solid scrim instead of relying on `drop-shadow` over a busy illustration. | The cited code is unchanged |
| 11 | Medium | **Learner gamification shown unchanged to Mentors and Enablers** (PROF-05). Mentor and Enabler profiles are identical to the Learner one (karma, rank, level, grit, Mu Voyage, "Complete tasks to see your breakdown!"). Mentor-specific info (verification status, sessions, IGs mentored) is absent even though the page fires `mentor/status` and `mentor/overview` (both 400). | Role-aware stat row: Mentor → verification status chip ("Pending review — usually 3 days"), sessions held, IGs; Enabler → campus, students supported. Keep karma as a secondary tab. | From the second audit |
| 12 | Medium | **Company profile: broken logo, "Post a Job" locked four times with no reason** (PROF-09). The logo tile shows the image's alt text ("UX Audit T…") instead of a fallback monogram. "Post a Job" appears in the banner, in Quick actions, as "Post New" and as the empty-state CTA, all with a lock icon and no explanation; the only hint is an orange line "Registrations are typically reviewed within 3 business days" under the completeness bar. "Est. 10" is ambiguous. | One status `Alert` at top: "Your company is under review (usually 3 business days). You can complete your profile meanwhile; posting jobs unlocks after approval." Show "Post a Job" once (disabled, with tooltip). Fallback to initials when the logo fails (`onError`). Label "Est. 2010" / "Founded". | From the second audit |
| 13 | Low | **Four edit entry points and a one-item "Quick actions" card** (PROF-06). Cover pencil (top-right of banner, "Add cover photo"), "Edit Profile", IG pencil, socials pencil; Quick actions contains only "Account Settings", which duplicates sidebar "Settings". | Keep "Edit Profile" as the single primary edit; label the cover control "Change cover"; drop the Quick actions card for learners (or fill it with real actions: "Share profile", "Download résumé"). | From the second audit |
| 14 | Low | **Same feature, three names: µJourney / MuJourney / "Mu Voyage", and "lvl1 [0/1230]"** (PROF-08). Sidebar "µJourney", tab title "MuJourney", profile tab "Mu Voyage"; inside the tab levels read "lvl1 [0/1230]" in brackets. | Use "µJourney" everywhere; level rows "Level 1 · 0 / 1,230 karma". | From the second audit |

## Bugs

These need a code change, not only a new layout.

| # | Severity | Bug | Fix | Status |
|---|---|---|---|---|
| 15 | Medium | **Company logo renders as broken image alt text** (PROF-B1). Broken image showing wrapped alt text "UX Audit T…" in the white tile. | Logo or initials fallback. | From the second audit |
| 16 | Low | **Setup bar shown to company accounts awaiting approval** (PROF-B2). `user.data.company` is null while pending, so the bar shows. | No Discord prompt for companies ([`connect-banner.tsx:31-32`](../../../src/components/dashboard/connect-banner.tsx#L31) intends this). | The cited code is unchanged |

## Screen sizes

| Viewport | Findings |
|---|---|
| Desktop 1440×900 | Works; setup bar overlaps "Profile Settings" (PROF-01); heatmap labels collide (PROF-07). |
| Tablet 768×1024 | [DS-16](../shared/app-shell.md) sidebar takes 240px; h1 truncated "UX Audi…" (PROF-03); stats become 2×2; tabs strip cut at "Achievements"; setup bar covers "Current Level". |
| Mobile 390×844 | 2605px tall; sidebar cards before tabs (PROF-02); Share/Edit become unlabeled icons (A11Y below); setup bar covers a stat card; tab strip scrolls with hidden scrollbar ([DS-01](../shared/design-direction.md)). | desktop · tablet · mobile · mentor mobile · company tablet.

## Accessibility

| Issue | Where | Severity | Fix |
|---|---|---|---|
| The three privacy `Switch`es (Public Profile, Open to Work, Open to Gigs) have no accessible name | Browser: 3 × `button[role=switch]` with no aria-label/labelledby (all roles, all viewports); [`profile-settings.tsx:84-88`](../../../src/features/profile/components/profile-settings.tsx#L84) | High | `aria-labelledby` pointing at the setting title id, `aria-describedby` at its description |
| Mobile Share / Edit Profile buttons are icon-only with no name | Browser 390px: 2 extra unnamed buttons; label text is `hidden sm:inline` ([`profile-header.tsx:328-341`](../../../src/features/profile/components/profile-header.tsx#L328)) | High | Add `aria-label="Share profile"` / `"Edit profile"` (or `sr-only` text) |
| Tab strip is plain buttons: no `role=tablist/tab`, no `aria-selected`, no arrow keys | Browser: 0 `role=tab`; [`profile-tabs.tsx:39-56`](../../../src/features/profile/components/profile-tabs.tsx#L39) | Medium | Use shadcn `Tabs` |
| Switches are 36×20px | Automated `small` list | Medium | 44px hit area wrapper ([DS-09](../shared/forms.md)) |
| White name/MUID over a bright illustration relies on drop-shadow | Screenshots | Medium | Dark gradient scrim behind identity block |
| Heading order h1 → h3, card labels uppercase | Automated headings | Low | [DS-03](../shared/design-direction.md) |
| Grit "On Fire" chip green text on green tint | Screenshot | Low | [DS-05](../shared/buttons-and-colour.md) |

## Modals and sheets

| Name | Today | Proposed |
|---|---|---|
| Edit Profile | Long centred dialog | Sheet with three groups and Save fixed at the bottom |
| Share Profile | QR, link field, two copy buttons and a share button | One Copy link, one Download QR, and the public switch |
| Edit Interest Groups | Separate dialog for choosing groups | Keep; show the limit and a count |
| Achievement details / Issue credential | Opens from an achievement | Keep; name the credential in the title |
| Account Settings | Change Password, Sign Out, Delete | Replace with a link to Settings |

**Drawn above:** Share Profile; Edit Profile; Issue Verifiable Credential; Edit interest groups; Edit social links; Mentor View of your profile; Edit Mentor Profile.

## Table, modal, sheet or page?

Tabs for the six sections. Edit Profile becomes a **sheet** because it is long. Share stays a **dialog**. Account Settings links to the settings page instead of a second dialog.

## Data and images kept

Nothing is removed. Banner, avatar, name, campus code, muid, private badge, member since, karma, rank, level, grit meter, six tabs, interest groups, activity heatmap, quick actions, three switches, social links.

## Field check

121 of the 181 labels found in this page's code appear word for word in the design above. These are not drawn, or are worded differently. **They must stay when the page is built (most belong to another role's version of this shared page, which has its own doc):** Please try again later; Pending Verification; Discard; Title; Description; Visibility; Published — visible on profile; Archived — hidden, kept for reference; Media & Links; Logo; Team Members; Team members can be added after saving; Review & Submit; Description Preview; Screenshots; Built With; Makers; Upvote; Sign in to leave a comment; Creator; Project options; My μLearn Profile; Charged Up; Needs a Spark; Mine Left; None; Male; Prefer not to say; Upload a profile image ·; MUID; All; Maker; Intern Task; Scroll to see more; Less; Retry loading badges; Enlarge credential image; Select DID to issue credential to; Enlarged credential image; How to link your DID; Verifiable Credential (VC) URL; Sign Out; Please try refreshing the page; Upcoming Session; Platform Mentor; Company Mentor; Not specified; Company; Available after company verification; Avg. Hire Karma; Post a Job; Company credentials; Profile completeness; From Our Hires; Website; Post a Job (Locked); Manage job; Apply; Post new job; Post new job (Locked).

## Components

- **Reuse as they are:** `Tabs`, `StatCard`, `Card`, `Switch`, `Sheet`, `Dialog`, `Alert`, `Avatar`, `Combobox`

[Back to the index](../README.md)
