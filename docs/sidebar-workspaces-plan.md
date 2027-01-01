# Sidebar: one workspace per persona, all open by default

Status: plan only. Who can open which page does not change. Rows move, Admins lose the Zonal and District rows, and Intern Leads get a Manage Interns row in place of Management.

## What it will look like

### Each persona

![Sidebar for a learner, intern, campus lead, mentor, company owner and admin](./sidebar-workspaces-personas.png)

### Every other role

![Sidebar for enablers, regional leads, campus IG leads, campus activation, IG leads, cluster leads, associates, fellows, intern leads, hub-only staff and notification senders](./sidebar-workspaces-other-roles.png)

### Company access and people with several roles

![Sidebar for a company co-admin, company mentor, mentor who owns a company, campus lead who is a mentor, campus lead who leads an IG, and admin who is a mentor](./sidebar-workspaces-shared-roles.png)

The purple dot marks a shared page, which is listed once. It is not part of the design. Every workspace heading ends in "Workspace", except Management. The text below uses the short names, such as Campus for Campus Workspace. Row titles stay as they are, except "Campus", which becomes "Campus Dashboard".

## Role audit

Checked on 2 January 2027 by running the current sidebar and page access rules for all 23 fixed roles, the per-IG and per-cluster roles, the three kinds of company access, the Push Notifications grant, and nine role combinations. No sidebar row leads to a page its role can't open.

Each line is the role's workspace after this change. Everyone also gets the common pages.

**Common pages only**
- Student, Ex Official, Bot Dev, Pre Member, Suspended
- Campus IG co-lead (`{code} CampusIGCoLead`)

**Campus**
- Campus Lead: Campus Dashboard, Campus Score, Edit Events, Collaboration Invites
- Enabler and Lead Enabler: Campus Dashboard, Edit Events
- Zonal Campus Lead: Zonal, Edit Events, Edit Weekly Twitches
- District Campus Lead: District, Edit Events, Edit Weekly Twitches
- Campus IG Lead (`{code} CampusIGLead`): Edit Events
- Campus Activation Team: Campus Score Review

**Mentor**
- Mentor: Sessions, Task Requests, Mentees, Edit Events

**Company**
- Owner: all 11 company pages, plus Talent Pool and Edit Events
- Co-admin: the same without Edit Problem Statements, IG Requests and Edit Events
- Company mentor: Talent Pool, Job Management, Task Management, Analytics & Insights, Impact & Feedback, next to their Mentor workspace

**Intern**
- Intern: all 8 intern pages
- Intern Lead: the same, plus Manage Interns. No Management workspace

**IG**
- IG Lead (general role): Edit Weekly Twitches, Edit Interest Groups
- Lead of one IG (`{code} IGLead`): Edit Events, Collaboration Invites, Edit Interest Groups, IG Tasks
- IG Cluster Lead, general or for one cluster: Task Verification

**Management**
- Admin: 8 rows, and no Campus workspace
- Associate: Management, Short Links, Edit Weekly Twitches
- Fellow: Management, Short Links
- Appraiser, Discord Moderator, Tech Team: Management
- Anyone granted Push Notifications: Notifications

### Access gaps found
These are access questions, so this plan does not change them:
- The lead of one IG can't open Edit Weekly Twitches, though a comment in `route-access.ts` says IG leads can. Only the general IG Lead role can.
- The general IG Lead role is allowed on the IG Tasks page but has no row for it. The code says the backend only accepts the lead of a specific IG, so the page rule looks too wide.
- Admins can open the intern pages but have no Intern workspace. They can also open Zonal and District, which have no data for them.
- Company owners lose µJourney and Learning Circle, while co-admins and company mentors keep them.
- Suspended users see the same common pages as a student.

## Problems today
- Only one workspace starts open; the rest are closed.
- A mentor, campus lead or company owner gets a "Management" workspace just to hold shared pages such as Edit Events.
- Talent Pool is a company page, but it sits in the common list.
- An Admin who also owns a company sees Edit Problem Statements twice, and both rows light up because they open the same page.
- Admins see Zonal and District, but both only load the signed-in lead's own zone or district, so an Admin gets no data.
- IG leads and cluster leads see their interest group tools under "Management".
- Intern Leads get a Management workspace, but the only thing they can open through it is Manage Interns, a few clicks deep.
- "Campus & Regions" and "Mentoring" don't match the persona names.

## Fixes

### 1. Everything open by default
- Every workspace starts open. People can still close one, and it stays closed until they reload or open a page inside it.
- Delete `defaultOpenGroup`, which is no longer needed.
- A person with only one workspace still gets a plain heading without an arrow.
- Long sidebars, such as an Admin's, scroll to the current page's row on load.

### 2. Shared pages appear once, in the person's own workspace
- **Edit Events:** Campus for campus, zonal, district and campus IG leads and enablers, Mentor for mentors, Company for company owners, IG for the lead of one IG.
- **Collaboration Invites:** Campus for Campus Leads, IG for the lead of one IG.
- **Edit Weekly Twitches:** Campus for zonal and district leads, IG for the general IG Lead.
- **Campus Score Review:** Campus for the Campus Activation Team, since it is their only page.
- Anyone with the Management hub keeps all of these, and the interest group tools, in Management, as now. Intern Leads don't count, because they no longer get the hub row.
- With several roles and no hub, the first match wins: Campus, Mentor, Company, then IG. The page is never listed twice.
- Notification senders have no workspace of their own, so Notifications stays in Management.
- An IG lead who is also a Campus Lead gets Edit Events and Collaboration Invites in Campus. One who is also a Mentor gets Edit Events in Mentor, and Collaboration Invites stays in IG.

### 3. Tidy the names and rows
- Name the workspaces "Campus Workspace" (was "Campus & Regions"), "Mentor Workspace" (was "Mentoring"), "Company Workspace", "Intern Workspace" and "IG Workspace" (new). "Management" keeps its name.
- Rename the "Campus" row to "Campus Dashboard", so it doesn't repeat its heading.
- Move Talent Pool into Company, under Operations. Its lock for unverified companies stays.
- Show Edit Problem Statements once, in Management, for an Admin who also owns a company.
- Show Zonal only to Zonal Campus Leads and District only to District Campus Leads. An Admin who also holds one of those roles keeps that row.
- Add the IG Workspace for IG leads and cluster leads. The name avoids repeating the common "Interest Groups" row. It holds Edit Interest Groups, IG Tasks, Task Verification and their shared pages.
- Add a "Manage Interns" row to Intern for Intern Leads, opening the existing Manage Interns page. Hide their Management row, unless another role gives them the hub.

## Implementation
1. `nav-config.ts`: new labels, move Talent Pool, and add a `sharedWith` list to the four shared rows. Limit the Zonal and District rows to their own lead roles. Add the IG Workspace and the Manage Interns row.
2. `nav-config.ts`: `groupManagementItems` picks one workspace for each shared row and drops rows that repeat the same link.
3. `use-filtered-nav.ts`: stop returning `defaultOpenGroup`.
4. `app-sidebar.tsx`: open by default, and scroll to the current row. Locks, badges, the icon-only sidebar and the phone sidebar stay the same.
5. `nav-groups.test.ts`: update the expected workspaces and replace the "starts open" tests. Add cases for mentor, campus lead, zonal lead, company owner, IG lead, campus IG lead, Campus Activation Team, company co-admin, company mentor, mentor with a company, Admin with a company, Admin without the Zonal and District rows, cluster lead, Intern Lead, and Intern Lead with a hub role.
6. Check `company-nav-access.test.ts` still passes with Talent Pool moved.
7. `route-access.ts`: correct the Weekly Twitches comment to say only the general IG Lead role has access. The rule itself stays.

## Decisions made (2 January 2027)
- Shared pages move into each person's own workspace (fix 2).
- The lead of one IG still can't open Edit Weekly Twitches.
- Admins don't get an Intern workspace, and lose the Zonal and District rows. The pages still open by link, as the intern pages do.
- Every workspace heading ends in "Workspace", except Management.
- IG leads and cluster leads get the IG Workspace, not Management.
- Intern Leads get Manage Interns inside Intern, not a Management workspace.
- Company owners stay without µJourney and Learning Circle. Co-admins and company mentors keep both.

## Still open from the last round
The code for the mobile topbar, bracketed counts, µJourney filter and Circle Health colours is written, and lint passes. These are left:
- Typecheck and tests have not been run to the end, because they were stopped.
- The topbar has not been checked in a browser yet.
- Circle Health's red "Inactive" badge is solid, while Active and Slow are soft tints. Make it a soft red to match.
