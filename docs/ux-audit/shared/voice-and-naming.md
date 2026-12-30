# Words and names

| | |
|---|---|
| **Applies to** | every page |
| **Score today** | 4/10 |
| **How it was checked** | browser and code |
| **Findings** | 1 high, 3 medium, 1 low |

The same thing has several names, and some jokes get in the way of the task.

## Existing UI

This is a pattern used across many pages. The page docs hold the screenshots.

## Proposed UI

This doc is about words, so it has a rewrite table and no picture.

```text
Today                                  Use
─────────────────────────────────────  ───────────────────────────────
Submit Progress / Detail your heroic   What did you work on today?
deeds
Time Channelled                        Hours
Reason for Respite                     Reason for leave
Council Review Note                    Reviewer's note
Search heroes…                         Search interns
Nothing here. Yet.                     No sessions yet
Passout Year / Year of Pass            Graduation year
```

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | High | Role-play wording hides the job in the intern area: "Detail your heroic deeds", "Time Channelled", "guild duties", "Oversee the realm of active learners". | [`intern-timesheet-client.tsx:360`](../../../src/app/%28dashboard%29/dashboard/intern/timesheet/intern-timesheet-client.tsx#L360); [`intern-task-client.tsx:78`](../../../src/app/%28dashboard%29/dashboard/intern/tasks/intern-task-client.tsx#L78) | Plain words. Put warmth in success and empty states. |
| 2 | Medium | The brand appears as μLearn, µLearn, muLearn, MuLearn and uLearn. | Seen on Register, Company and Courses | µLearn everywhere. |
| 3 | Medium | The ID appears as MuID, MUID, Mu ID, µID and muid. | Seen on Sign in, Leaderboard and Connect Discord | "muid" in text. |
| 4 | Medium | Menu and page titles differ: Weekly Twitches / Office Hours, µVerse / MuVerse, Task Requests / My Tasks, Search / Find & Connect. | Seen | One name for menu, title and browser tab. |
| 5 | Low | The browser tab repeats the name: "Sign In, μLearn, μLearn". | Measured on 15+ pages | Use the title template once. |

[Back to the index](../README.md)
