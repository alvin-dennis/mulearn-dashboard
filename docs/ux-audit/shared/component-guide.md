# Component guide

The proposed designs use the components already in `src/components`. This page says which one to use for each job, and describes the shared additions. None of the additions has been built.

## Which one to use

| Job | Use | Not |
|---|---|---|
| Compare many rows | `Table` with `SearchBar` and `Pagination` | A grid of cards |
| Browse things with a picture or summary | `Card` | A table |
| See or edit one item without losing the list | `Sheet` | A tall dialog |
| One decision, or up to about five fields | `Dialog` | A page |
| Confirm something risky | `ConfirmDialog` with the right `variant` | `window.confirm` |
| More than about ten fields, or several steps | A page with `StepperHeader` or `Tabs` | A dialog |
| Switch between views of one thing | `Tabs` | Rows of blue buttons |

## Existing components to rely on

| Component | Use it for |
|---|---|
| [`PageHeader`](../../../src/components/ui/page-header.tsx) | Every page title, description and main action |
| [`StatCard`](../../../src/components/ui/stat-card.tsx) | Numbers at the top of a page |
| [`StateDisplay`](../../../src/components/ui/state-display.tsx) | Empty states, with a title, a reason and one action |
| [`QueryErrorState`](../../../src/components/ui/query-error-state.tsx) | Failed loads, with a retry |
| [`ConfirmDialog`](../../../src/components/ui/confirm-dialog.tsx) | `variant="default"` for harmless, `"warning"` for reversible, `"destructive"` for deletes |
| [`StepperHeader`](../../../src/components/stepper-header.tsx) | Any form with steps |
| [`OptionCard`](../../../src/components/ui/option-card.tsx) | Choosing one of a few options |
| [`MuidSearchInput`](../../../src/components/ui/muid-search-input.tsx) | Picking a person, in place of typing a muid |
| [`SkillSearchInput`](../../../src/components/ui/skill-search-input.tsx) | Picking a skill, in place of an ID |
| [`Combobox`](../../../src/components/ui/combobox.tsx) | Long lists such as colleges and events |
| [`CustomDateTimePicker`](../../../src/components/ui/custom-datetime-picker.tsx) | Every date and time |
| [`Table`](../../../src/components/dashboard/table/Table.tsx) | Every list of records |

## New shared components for the µLearn look

These come from patterns on the new mulearn.org or repeat across several pages. Build each once in `src/components/ui` and reuse it. None has been built yet.

| Component | What it does | Built from | Used on |
|---|---|---|---|
| `PageHero` | Two-tone title, one line, up to two actions, a character | `PageHeader` | Homes, interest groups, circles |
| `StatPanel` | Pale blue strip of numbers | `StatCard` | Profile, campus, company, management |
| `Steps` | Numbered 01 to 05 path with done, current and next | `StepperHeader` | Register, tasks, approvals, hiring |
| `FilterPills` | Rounded tabs with counts | `Tabs` | Most lists |
| `FilterChips` | Filters in use, each removable, and Clear all | `Badge`, `Button` | Jobs, talent pool, search |
| `PosterCard` | 4:5 poster, status, date, organiser, actions | `Card`, `RemoteImage` | Events, manage events, twitches |
| `FeaturedSlider` | One featured event at a time, with arrows and dots | `PosterCard` | Learner home, events |
| `ImageCard` | Picture on top, text below | `Card`, `RemoteImage` | Projects, templates |
| `IgTile` | Interest group in its cluster colour | `Card` | Interest groups |
| `ClusterBadge` and `KarmaChip` | One look for clusters and for karma | `Badge` | Everywhere |
| `TicketCard` | Date at the side, details beside it | `Card` | Sessions, problem statements |
| `ProgramTabs` | Large tabs that say what each programme is | `Tabs` | Weekly twitches |
| `Podium` | Top three with photos | `Avatar` | Leaderboards |
| `LevelMap` | Levels 1 to 7 with their badges | none | Profile, µJourney |
| `Timeline` | Dated entries on a dotted line | none | Logs, changelog, histories |
| `ReviewDesk` | List on the left, open item on the right, next item after a decision | `Table`, `Sheet` on phones | Verification, leave, jobs |
| `BulkBar` | Actions for selected rows | `Button` | Users, interns, appraisal |
| `Lanes` | Board by status | `Card` | Intern tasks, problem statements |
| `WeekStrip` | Seven days, tap one to open it | `Calendar` | Timesheet, sessions |
| `RuleSentence` | Shows a rule as a sentence | `Badge` | Achievement rules, job eligibility |
| `ColumnBrowser` | Side-by-side lists that narrow down | `Card` | Locations |
| `CtaBanner` | One blue banner for the one thing that matters | `Button` | At most once per page |

## New shared components for reliability

Each one replaces the same problem in several places.

### `RemoteImage`

For any image whose address comes from the server or a person. It shows a fallback when the host is not allowed or the image fails, so it can never take a page down.

```tsx
<RemoteImage src={company.logo} alt="" width={48} height={48} fallback={<Initials name={company.name} />} />
```

Used by: company profile, company analytics, interest groups, events, circles, projects.

### `PasswordInput`

`Input` with a named show and hide button.

```tsx
<PasswordInput autoComplete="new-password" rules={[{ label: "8 characters or more", test: (v) => v.length >= 8 }]} {...field} />
```

Used by: sign in, register, reset password, change password.

### `AccessNotice`

`Alert` with a reason and the next step, for pages a person can see but not use yet.

```tsx
<AccessNotice title="Mentoring opens once you're approved" description="You'll get an email." action={<Button>View application</Button>} />
```

Used by: mentor sessions, mentees, opportunities, no-access pages.

### `RowDetailsSheet`

`Sheet` that lists every field of a table row, so wide tables can show fewer columns without losing data.

```tsx
<RowDetailsSheet title={task.title} fields={fields} actions={<Button>Edit task</Button>} />
```

Used by: tasks list, error log, zonal and district lists.

## Changes to existing components

`Pagination` gains page numbers, a rows-per-page choice and "Showing 1–20 of 74,377". `Table` turns each row into a card on phones.

### `Table` errors

`Table` also gets two optional props, so existing uses keep working:

```tsx
<Table rows={rows} isLoading={isLoading} error={error} onRetry={refetch} /* existing props */ />
```

When `error` is set, the table shows `QueryErrorState` and not "No data to display".

[Back to the index](../README.md)
