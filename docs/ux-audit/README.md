# µLearn dashboard UX audit and redesign

130 page docs and 12 shared docs. Each page doc shows the existing UI, a proposed UI in light and dark, the issues and bugs with their fixes, and which table, modal, sheet or page to use. No app code was changed.

## What is new in this version

- **Every proposed design was redrawn** in the style of the new mulearn.org (`mulearnhome`, `origin/dev`), in light and dark, for laptop and phone.
- **Nothing on today's pages is dropped.** Event posters, covers, logos, badges and photos stay. Each page doc has a field check: of 3,423 labels found in the code, 2,527 appear word for word in the designs. The rest (mostly dropdown choices, messages, reworded labels and labels for another role) are listed in that doc as things to keep when building.
- **Every design shows a busy platform:** full lists with page numbers. Totals such as 74,377 learners, 879 circles and 142 events come from mulearn.org. All people, companies and other values are invented.
- **Empty, private, locked and error versions are separate.** They sit under "Other states" in each doc and in the [states gallery](shared/states.md).
- **The second audit (`ui-ux-audit.zip`) is merged in:** 787 UI issues, 138 bugs and 551 accessibility rows. Of the UI issues, 44 matched one already listed, so they share a row.

## How it was checked

- **Browser and code: 62 pages.** Opened in Zen Browser on `localhost:3000` against the dev backend, as a learner, mentor, enabler and company. Desktop, phone (390px) and dark mode.
- **Code, drawn with sample data: 68 pages.** The supplied logins can't open the admin, intern, zonal, district and interest group lead areas. For these, today's code was run in a separate copy with invented data, and the pictures show the real page, its main tabs and the dialogs one click away. Dialogs deeper than that are listed in words, not pictured. Nobody signed in as those roles, so real records, permissions and server errors were not checked.
- **Second audit:** its findings are marked with their original numbers, such as `REG-01` or `DS-05`. The Status column says whether the code they cite has changed since. The high-impact ones on changed files were rechecked by hand; the rest were not retested.
- Creating, editing and deleting were blocked during the audit, so what happens after a successful save was not seen.
- Screenshots come from the dev server and are not blurred, so they show the names and emails stored there. **Check them before pushing this folder to a public repository.**
- Scores are a designer's judgement from 1 to 10 of the page as it is today. They are not user-test results.
- The root address `/` has no doc: it only sends people to another page.

## What was found

1397 findings: 19 critical, 255 high, 722 medium and 401 low.

- **Critical:** the page breaks, misleads, or risks real harm.
- **High:** blocks or confuses many people.
- **Medium:** slows people down.
- **Low:** polish.

## Where to start

1. **Stop images from crashing pages.** Some interest groups, and any company with a logo on another site, get an error page. See [Images](shared/images.md).
2. **Tell people when loading failed.** 52 of the 59 files that use the shared table show a failure as an empty list. See [Tables](shared/tables.md) and [States](shared/states.md).
3. **Fix button and label colours.** Button labels are hard to read in light mode and turn black in dark mode. A few colour tokens fix every page. See [Buttons and colour](shared/buttons-and-colour.md) and [Design direction](shared/design-direction.md).
4. **Repair registration.** One failure shows nothing at all, and another leaves a half-made account. See [Register](auth/register.md).
5. **Rebuild µJourney as a list.** It is the core of the product and the hardest page to scan. See [µJourney](learner/mujourney.md).
6. **Name what is being deleted.** Admin confirmations say "this user". See [Modals](shared/modals.md).

## Rules every proposed design follows

- Every field and image on a page today stays on that page, or one click away in its sheet.
- Existing components first. New ones are shared, never one-off, and are listed in the [component guide](shared/component-guide.md).
- **Table** to compare rows. **Cards or posters** to browse. **Sheet** for one item's details or a long form. **Dialog** for a decision or up to about five fields. **Page** for anything longer.
- Lists use pages with numbers. On phones, table rows become cards.

## Every critical issue

| Page | Issue |
|---|---|
| [Create account](auth/register.md) | If the role list has not loaded, submitting throws an error that an empty `catch` swallows. The button appears to do nothing. |
| [Create account](auth/register.md) | The account is created first and the college or company afterwards. If the second call fails, a retry reports that the email already exists. |
| [Google sign-in return](auth/callback.md) | A cancelled or broken Google return leaves people on "Authenticating…" with no message or link. |
| [Buttons, colour and dark mode](shared/buttons-and-colour.md) | Destructive buttons show black text on red in light mode. |
| [Remote images that crash a page](shared/images.md) | `media-dev.mulearn.org` is not in the allowed hosts, so an interest group using it cannot be opened. |
| [Remote images that crash a page](shared/images.md) | Companies can type any logo URL, and any unlisted host crashes their own Profile and Analytics. |
| [Data tables](shared/tables.md) | A failed request looks like an empty list. 52 of the 59 files have no visible error handling, and the table itself prints "No data to display". |
| [Loading, empty and error states](shared/states.md) | A refused or failed request is presented as emptiness. A mentor without approval sees "Nothing here. Yet. Curiosity doesn't always find answers on the first try." |
| [Interest group](community/interest-group-detail.md) | The page shows "Section Failed to Load" and raw code text. Retry cannot help. |
| [Mentor sessions](mentor/sessions.md) | A refused request shows "Nothing here. Yet. Curiosity doesn't always find answers on the first try." |
| [Mentees](mentor/mentees.md) | A 403 looks like having no mentees. |
| [Opportunities](mentor/opportunities.md) | "Failed to load…" messages stack on load, one per request. |
| [Company profile](company/profile.md) | A logo on any other site replaces the page with "Something went wrong". Try Again cannot fix it. |
| [Company analytics](company/analytics.md) | An external logo address crashes the page. |
| [Manage users](management/manage-users.md) | "Are you sure you want to delete this user?" does not name the person. |
| [Transfer organization](management/organizations-transfer.md) | Source is typed as a code and destination as a UUID. |
| [Tasks list](management/tasks-list.md) | 17 columns at 5–12% width. |
| [Achievement rules](management/achievements-rules.md) | "Skill ID" expects a UUID. |
| [Error log](management/error-log.md) | "Clear" empties the log file immediately, beside Download, with no confirmation. |

## Shared (read these first)

| Doc | Route | Score | Checked in | Critical / High / all |
|---|---|---|---|---|
| [Component guide](shared/component-guide.md) | all pages | | code | |
| [Design direction](shared/design-direction.md) | all pages |  | browser and code | 0 / 3 / 13 |
| [Sidebar, top bar and menus](shared/app-shell.md) | every signed-in page | 5 | browser and code | 0 / 6 / 18 |
| [Buttons, colour and dark mode](shared/buttons-and-colour.md) | every page | 4 | browser and code | 1 / 6 / 11 |
| [Remote images that crash a page](shared/images.md) | profile, company, interest groups, events, circles, projects | 2 | browser and code | 2 / 1 / 3 |
| [Data tables](shared/tables.md) | every admin list, plus mentor and company lists | 4 | browser and code | 1 / 3 / 11 |
| [Loading, empty and error states](shared/states.md) | every page | 5 | browser and code | 1 / 2 / 11 |
| [Dialogs and confirmations](shared/modals.md) | about 110 dialog and sheet files | 5 | browser and code | 0 / 4 / 8 |
| [Form fields](shared/forms.md) | every form | 5 | browser and code | 0 / 4 / 9 |
| [What's New and guided tours](shared/tours.md) | first sign-in, then most pages | 3 | browser and code | 0 / 2 / 5 |
| [Words and names](shared/voice-and-naming.md) | every page | 4 | browser and code | 0 / 1 / 5 |
| [Not found, error and loading pages](shared/error-pages.md) | unknown addresses and crashes | 6 | browser and code | 0 / 1 / 4 |

## Sign in and sign up

| Doc | Route | Score | Checked in | Critical / High / all |
|---|---|---|---|---|
| [Sign in](auth/login.md) | `/login` | 6 | browser and code | 0 / 2 / 11 |
| [Create account](auth/register.md) | `/register` | 4 | browser and code | 2 / 5 / 17 |
| [Forgot password](auth/forgot-password.md) | `/forgot-password` | 7 | browser and code | 0 / 0 / 6 |
| [Reset password](auth/reset-password.md) | `/reset-password` | 7 | browser and code | 0 / 0 / 5 |
| [Google sign-in return](auth/callback.md) | `/callback` | 3 | browser and code | 1 / 1 / 5 |

## Onboarding

| Doc | Route | Score | Checked in | Critical / High / all |
|---|---|---|---|---|
| [Choose interests](onboarding/interests.md) | `/onboarding/interests` | 5 | code, drawn with sample data | 0 / 2 / 11 |
| [Choose organisation](onboarding/organization.md) | `/onboarding/organization` | 4 | browser and code | 0 / 2 / 7 |

## Learner

| Doc | Route | Score | Checked in | Critical / High / all |
|---|---|---|---|---|
| [Learner home](learner/home.md) | `/dashboard` | 5 | browser and code | 0 / 4 / 16 |
| [My profile](learner/profile.md) | `/dashboard/profile` | 6 | browser and code | 0 / 4 / 16 |
| [Public profile](learner/public-profile.md) | `/profile/[muid]` | 4 | browser and code | 0 / 2 / 8 |
| [µJourney](learner/mujourney.md) | `/dashboard/mujourney` | 4 | browser and code | 0 / 4 / 14 |
| [Another member's journey](learner/mujourney-member.md) | `/dashboard/mujourney/[muid]` | 4 | browser and code | 0 / 1 / 7 |
| [Weekly Twitches](learner/weekly-twitches.md) | `/dashboard/weekly-twitches` | 5 | browser and code | 0 / 2 / 9 |
| [Leaderboard](learner/leaderboard.md) | `/dashboard/leaderboard` | 4 | browser and code | 0 / 1 / 10 |
| [µVerse](learner/muverse.md) | `/dashboard/muverse` | 5 | browser and code | 0 / 0 / 6 |
| [Changelog](learner/changelog.md) | `/dashboard/changelog` | 4 | browser and code | 0 / 1 / 9 |
| [Connect Discord](learner/connect-discord.md) | `/dashboard/connect-discord` | 6 | browser and code | 0 / 3 / 13 |
| [Jobs](learner/jobs.md) | `/dashboard/jobs` | 6 | browser and code | 0 / 5 / 17 |
| [My sessions](learner/sessions.md) | `/dashboard/sessions` | 5 | browser and code | 0 / 2 / 9 |
| [Projects](learner/projects.md) | `/dashboard/projects` | 6 | browser and code | 0 / 3 / 13 |
| [Problem statements](learner/problem-statements.md) | `/dashboard/problem-statements` | 8 | browser and code | 0 / 0 / 11 |
| [Problem statement](learner/problem-statement-detail.md) | `/dashboard/problem-statements/[idOrSlug]` | 8 | browser and code | 0 / 0 / 7 |

## Community

| Doc | Route | Score | Checked in | Critical / High / all |
|---|---|---|---|---|
| [Interest Groups](community/interest-groups.md) | `/dashboard/interest-groups` | 5 | browser and code | 0 / 3 / 14 |
| [Interest group](community/interest-group-detail.md) | `/dashboard/interest-groups/[id]` | 3 | browser and code | 1 / 2 / 13 |
| [Circles in a group](community/interest-group-circles.md) | `/dashboard/interest-groups/[id]/learning-circles` | 6 | browser and code | 0 / 0 / 7 |
| [Learning Circles](community/learning-circles.md) | `/dashboard/learning-circle` | 5 | browser and code | 0 / 3 / 15 |
| [Learning circle](community/learning-circle-detail.md) | `/dashboard/learning-circle/[id]` | 5 | browser and code | 0 / 1 / 14 |
| [Circle meeting](community/circle-meeting.md) | `/dashboard/learning-circle/[id]/meeting/[meet_id]` | 6 | code, drawn with sample data | 0 / 2 / 9 |
| [My invitations](community/circle-invites.md) | `/dashboard/learning-circle/invites` | 7 | browser and code | 0 / 1 / 7 |
| [Invite link](community/circle-invite-link.md) | `/dashboard/learning-circle/invite/[link_id]` | 6 | browser and code | 0 / 2 / 9 |
| [Find people: learners](community/search-learners.md) | `/dashboard/search/students`<br>`/dashboard/search` | 4 | browser and code | 0 / 3 / 13 |
| [Find people: mentors](community/search-mentors.md) | `/dashboard/search/mentors` | 4 | browser and code | 0 / 1 / 10 |
| [Find campuses](community/search-campuses.md) | `/dashboard/search/campuses` | 5 | browser and code | 0 / 2 / 11 |
| [Manage problem statements](community/manage-problem-statements.md) | `/dashboard/manage-problem-statements` | 7 | browser and code | 0 / 1 / 8 |
| [Manage one problem statement](community/manage-problem-statement-detail.md) | `/dashboard/manage-problem-statements/[id]` | 7 | code, drawn with sample data | 0 / 0 / 7 |

## Events

| Doc | Route | Score | Checked in | Critical / High / all |
|---|---|---|---|---|
| [Events](events/list.md) | `/dashboard/events` | 5 | browser and code | 0 / 3 / 13 |
| [Event](events/detail.md) | `/dashboard/events/[id]` | 5 | browser and code | 0 / 4 / 10 |
| [Manage events](events/manage.md) | `/dashboard/manage-events` | 6 | browser and code | 0 / 2 / 11 |
| [Manage one event](events/manage-detail.md) | `/dashboard/manage-events/[id]` | 6 | code, drawn with sample data | 0 / 4 / 11 |

## Settings

| Doc | Route | Score | Checked in | Critical / High / all |
|---|---|---|---|---|
| [Settings](settings/hub.md) | `/dashboard/settings` | 5 | browser and code | 0 / 0 / 8 |
| [Change password](settings/account.md) | `/dashboard/settings/account` | 4 | browser and code | 0 / 3 / 10 |
| [Change organization](settings/organization.md) | `/dashboard/settings/organization` | 4 | browser and code | 0 / 3 / 10 |

## Campus

| Doc | Route | Score | Checked in | Critical / High / all |
|---|---|---|---|---|
| [Campus page](campus/public.md) | `/dashboard/campus/[id]` | 5 | browser and code | 0 / 2 / 12 |
| [Campus dashboard](campus/manage.md) | `/dashboard/campus/manage` | 4 | browser and code | 0 / 5 / 15 |
| [Collaboration invites](campus/collaboration-invites.md) | `/dashboard/collaborations/incoming` | 7 | code, drawn with sample data | 0 / 1 / 10 |
| [Enabler home](campus/enabler-home.md) | `/dashboard` | 5 | browser and code | 0 / 3 / 15 |

## Regions and interest group leads

| Doc | Route | Score | Checked in | Critical / High / all |
|---|---|---|---|---|
| [Zonal dashboard](regions/zonal.md) | `/dashboard/zonal` | 5 | code, drawn with sample data | 0 / 1 / 13 |
| [District dashboard](regions/district.md) | `/dashboard/district` | 5 | code, drawn with sample data | 0 / 1 / 10 |
| [Interest groups I lead](regions/edit-ig-list.md) | `/dashboard/edit-ig` | 4 | code, drawn with sample data | 0 / 1 / 8 |
| [Edit interest group](regions/edit-ig-detail.md) | `/dashboard/edit-ig/[id]` | 5 | code, drawn with sample data | 0 / 2 / 12 |
| [Interest group tasks](regions/ig-tasks.md) | `/dashboard/ig-tasks` | 6 | code, drawn with sample data | 0 / 0 / 3 |
| [Short links](regions/url-shortener.md) | `/dashboard/url-shortener` | 5 | code, drawn with sample data | 0 / 1 / 12 |
| [Link analytics](regions/url-analytics.md) | `/dashboard/url-shortener/[id]/analytics` | 5 | code, drawn with sample data | 0 / 1 / 10 |

## Mentor

| Doc | Route | Score | Checked in | Critical / High / all |
|---|---|---|---|---|
| [Mentor home and application](mentor/home.md) | `/dashboard`<br>`/dashboard/mentor` | 6 | browser and code | 0 / 4 / 13 |
| [Mentor sessions](mentor/sessions.md) | `/dashboard/mentor/sessions` | 4 | browser and code | 1 / 3 / 9 |
| [Mentees](mentor/mentees.md) | `/dashboard/mentor/mentees` | 3 | browser and code | 1 / 0 / 10 |
| [Opportunities](mentor/opportunities.md) | `/dashboard/mentor/opportunities` | 3 | browser and code | 1 / 4 / 13 |
| [Task requests](mentor/task-requests.md) | `/dashboard/mentor/task-requests` | 5 | browser and code | 0 / 3 / 12 |

## Company

| Doc | Route | Score | Checked in | Critical / High / all |
|---|---|---|---|---|
| [Company dashboard](company/home.md) | `/dashboard/company` | 5 | browser and code | 0 / 2 / 10 |
| [Company profile](company/profile.md) | `/dashboard/profile (company)`<br>`/dashboard/company/profile` | 2 | browser and code | 1 / 1 / 4 |
| [Edit company profile](company/profile-edit.md) | `/dashboard/company/profile/edit` | 6 | browser and code | 0 / 5 / 14 |
| [Company jobs](company/jobs.md) | `/dashboard/company/jobs` | 6 | browser and code | 0 / 0 / 7 |
| [Create job](company/job-create.md) | `/dashboard/company/jobs/create` | 7 | browser and code | 0 / 1 / 6 |
| [Job and applicants](company/job-detail.md) | `/dashboard/company/jobs/[jobId]` | 6 | code, drawn with sample data | 0 / 1 / 6 |
| [Edit job](company/job-edit.md) | `/dashboard/company/jobs/[jobId]/edit` | 6 | code, drawn with sample data | 0 / 1 / 5 |
| [Company tasks](company/tasks.md) | `/dashboard/company/tasks` | 6 | browser and code | 0 / 1 / 7 |
| [Company mentors](company/mentors.md) | `/dashboard/company/mentors` | 6 | browser and code | 0 / 2 / 6 |
| [Interest group requests](company/ig-requests.md) | `/dashboard/company/ig-requests` | 5 | browser and code | 0 / 2 / 8 |
| [Company analytics](company/analytics.md) | `/dashboard/company/analytics` | 2 | browser and code | 1 / 2 / 8 |
| [Co-administrators](company/co-admins.md) | `/dashboard/company/admin` | 7 | browser and code | 0 / 1 / 6 |
| [Impact & feedback](company/feedback.md) | `/dashboard/company/feedback` | 7 | browser and code | 0 / 0 / 6 |
| [Collaborations](company/collaborations.md) | `/dashboard/company/collaborations` | 7 | browser and code | 0 / 1 / 6 |
| [Interest group sponsorships](company/ig-sponsorship.md) | `/dashboard/company/ig-sponsorship` | 4 | browser and code | 0 / 2 / 8 |
| [Event templates](company/event-templates.md) | `/dashboard/company/event-templates` | 6 | browser and code | 0 / 2 / 7 |
| [Talent pool](company/talent-pool.md) | `/dashboard/talent-pool` | 5 | browser and code | 0 / 3 / 10 |
| [Company home](company/overview.md) | `/dashboard` | 6 | browser and code | 0 / 2 / 15 |

## Intern

| Doc | Route | Score | Checked in | Critical / High / all |
|---|---|---|---|---|
| [Intern overview](intern/home.md) | `/dashboard/intern` | 5 | code, drawn with sample data | 0 / 1 / 12 |
| [Intern tasks](intern/tasks.md) | `/dashboard/intern/tasks` | 4 | code, drawn with sample data | 0 / 4 / 12 |
| [Daily timesheet](intern/timesheet.md) | `/dashboard/intern/timesheet` | 4 | code, drawn with sample data | 0 / 2 / 11 |
| [Leave](intern/leave.md) | `/dashboard/intern/leave` | 5 | code, drawn with sample data | 0 / 1 / 13 |
| [Monthly review](intern/monthly-review.md) | `/dashboard/intern/monthly-review` | 6 | code, drawn with sample data | 0 / 0 / 9 |
| [My team](intern/team.md) | `/dashboard/intern/team` | 6 | code, drawn with sample data | 0 / 0 / 6 |
| [Intern leaderboard](intern/leaderboard.md) | `/dashboard/intern/leaderboard` | 5 | code, drawn with sample data | 0 / 3 / 13 |
| [Activity log](intern/activity-log.md) | `/dashboard/intern/quest-log` | 6 | code, drawn with sample data | 0 / 0 / 11 |

## Management

| Doc | Route | Score | Checked in | Critical / High / all |
|---|---|---|---|---|
| [Management](management/hub.md) | `/dashboard/management` | 6 | code, drawn with sample data | 0 / 1 / 10 |
| [User management hub](management/user-management.md) | `/dashboard/management/user-management` | 4 | code, drawn with sample data | 0 / 0 / 8 |
| [Verification hub](management/verification.md) | `/dashboard/management/verification` | 5 | code, drawn with sample data | 0 / 1 / 4 |
| [Community hub](management/community.md) | `/dashboard/management/community` | 4 | code, drawn with sample data | 0 / 0 / 7 |
| [System hub](management/system.md) | `/dashboard/management/system` | 4 | code, drawn with sample data | 0 / 0 / 7 |
| [Features](management/system-features.md) | `/dashboard/management/system/features` | 6 | code, drawn with sample data | 0 / 2 / 9 |
| [Manage users](management/manage-users.md) | `/dashboard/management/manage-users` | 5 | code, drawn with sample data | 1 / 2 / 8 |
| [Manage roles](management/manage-roles.md) | `/dashboard/management/manage-roles` | 5 | code, drawn with sample data | 0 / 4 / 10 |
| [Role verification](management/role-verification.md) | `/dashboard/management/role-verification`<br>`/dashboard/management/mentor-verification`<br>`/dashboard/management/manage-companies`<br>`/dashboard/management/organizations/verify` | 6 | code, drawn with sample data | 0 / 2 / 30 |
| [Session verification](management/session-verification.md) | `/dashboard/management/session-verification` | 6 | code, drawn with sample data | 0 / 2 / 11 |
| [Organization hub](management/organizations-hub.md) | `/dashboard/management/organizations` | 4 | code, drawn with sample data | 0 / 1 / 5 |
| [Manage organizations](management/organizations-list.md) | `/dashboard/management/organizations/list` | 5 | code, drawn with sample data | 0 / 1 / 12 |
| [Affiliations](management/organizations-affiliation.md) | `/dashboard/management/organizations/affiliation` | 6 | code, drawn with sample data | 0 / 0 / 9 |
| [Departments](management/organizations-departments.md) | `/dashboard/management/organizations/departments` | 6 | code, drawn with sample data | 0 / 1 / 9 |
| [Transfer organization](management/organizations-transfer.md) | `/dashboard/management/organizations/transfer` | 4 | code, drawn with sample data | 1 / 3 / 11 |
| [Task hub](management/tasks-hub.md) | `/dashboard/management/tasks` | 4 | code, drawn with sample data | 0 / 0 / 7 |
| [Tasks list](management/tasks-list.md) | `/dashboard/management/tasks/list` | 3 | code, drawn with sample data | 1 / 2 / 11 |
| [Create task](management/tasks-create.md) | `/dashboard/management/tasks/create` | 5 | code, drawn with sample data | 0 / 1 / 11 |
| [Bulk import tasks](management/tasks-bulk-import.md) | `/dashboard/management/tasks/bulk-import` | 6 | code, drawn with sample data | 0 / 1 / 8 |
| [Task types](management/tasks-type.md) | `/dashboard/management/tasks/task-type` | 6 | code, drawn with sample data | 0 / 1 / 9 |
| [Task verification](management/tasks-verification.md) | `/dashboard/management/tasks/task-verification` | 7 | code, drawn with sample data | 0 / 1 / 8 |
| [Achievements hub](management/achievements-hub.md) | `/dashboard/management/manage-achievements` | 5 | code, drawn with sample data | 0 / 0 / 8 |
| [Achievements list](management/achievements-list.md) | `/dashboard/management/manage-achievements/list` | 5 | code, drawn with sample data | 0 / 2 / 12 |
| [Achievement rules](management/achievements-rules.md) | `/dashboard/management/manage-achievements/rules` | 4 | code, drawn with sample data | 1 / 1 / 12 |
| [Simulate achievements](management/achievements-simulate.md) | `/dashboard/management/manage-achievements/simulate` | 5 | code, drawn with sample data | 0 / 1 / 10 |
| [Issue or revoke](management/achievements-issue.md) | `/dashboard/management/manage-achievements/issue` | 5 | code, drawn with sample data | 0 / 2 / 10 |
| [Bulk issue](management/achievements-bulk-issue.md) | `/dashboard/management/manage-achievements/bulk-issue` | 5 | code, drawn with sample data | 0 / 1 / 9 |
| [Achievement logs](management/achievements-logs.md) | `/dashboard/management/manage-achievements/logs` | 6 | code, drawn with sample data | 0 / 1 / 13 |
| [Manage interns](management/interns.md) | `/dashboard/management/manage-interns` | 4 | code, drawn with sample data | 0 / 4 / 16 |
| [Intern tasks (admin)](management/interns-tasks.md) | `/dashboard/management/manage-interns/tasks` | 5 | code, drawn with sample data | 0 / 1 / 12 |
| [Intern teams](management/interns-teams.md) | `/dashboard/management/manage-interns/teams` | 6 | code, drawn with sample data | 0 / 1 / 9 |
| [Timesheets](management/interns-timesheets.md) | `/dashboard/management/manage-interns/timesheets` | 5 | code, drawn with sample data | 0 / 1 / 14 |
| [Leave reviews](management/interns-leave.md) | `/dashboard/management/manage-interns/leave-reviews` | 5 | code, drawn with sample data | 0 / 2 / 12 |
| [Appraisal](management/interns-appraisal.md) | `/dashboard/management/manage-interns/appraisal` | 6 | code, drawn with sample data | 0 / 0 / 2 |
| [Manage interest groups](management/interest-groups.md) | `/dashboard/management/manage-interest-groups` | 4 | code, drawn with sample data | 0 / 3 / 11 |
| [Locations](management/locations.md) | `/dashboard/management/manage-locations` | 5 | code, drawn with sample data | 0 / 4 / 14 |
| [College levels](management/college-levels.md) | `/dashboard/management/college-levels` | 5 | code, drawn with sample data | 0 / 2 / 9 |
| [Channels](management/channels.md) | `/dashboard/management/channels` | 5 | code, drawn with sample data | 0 / 3 / 9 |
| [Discord moderation](management/discord-moderation.md) | `/dashboard/management/discord-moderation` | 6 | code, drawn with sample data | 0 / 1 / 9 |
| [Dynamic type](management/dynamic-type.md) | `/dashboard/management/dynamic-type` | 4 | code, drawn with sample data | 0 / 2 / 11 |
| [Error log](management/error-log.md) | `/dashboard/management/error-log` | 4 | code, drawn with sample data | 1 / 2 / 9 |
| [Karma vouchers](management/karma-voucher.md) | `/dashboard/management/karma-voucher` | 5 | code, drawn with sample data | 0 / 1 / 9 |
| [Notifications](management/notifications.md) | `/dashboard/management/notifications` | 7 | code, drawn with sample data | 0 / 1 / 7 |
| [Homepage hub](management/homepage.md) | `/dashboard/management/homepage` | 4 | code, drawn with sample data | 0 / 0 / 5 |
| [Career Labs](management/career-labs.md) | `/dashboard/management/homepage/career-labs` | 5 | code, drawn with sample data | 0 / 2 / 10 |
| [Manage weekly twitches](management/weekly-twitches.md) | `/dashboard/management/weekly-twitches` | 6 | code, drawn with sample data | 0 / 2 / 13 |
