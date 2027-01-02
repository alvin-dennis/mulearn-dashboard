# Sidebar: one workspace per persona, all open by default

Status: plan only. This is the frontend part. The backend part is in [sidebar-workspaces-backend-plan.md](./sidebar-workspaces-backend-plan.md).

- Rows move, Admins lose the Zonal and District rows, and Intern Leads get a Manage Interns row in place of Management.
- Page access changes only for the IG roles. The IG Lead manages every IG and cluster. Leads of an IG or cluster get the same tools, and can edit only the IGs they lead or the IGs in their cluster.

## What it will look like

### Each persona

![Sidebar for a learner, intern, campus lead, mentor, company owner and admin](./sidebar-workspaces-personas.png)

### Every other role

![Sidebar for enablers, regional leads, campus IG leads, campus activation, leads of an IG, the IG Lead, cluster IG leads, associates, fellows, intern leads, hub-only staff and notification senders](./sidebar-workspaces-other-roles.png)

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
- IG Lead (the IG manager): Edit Interest Groups, IG Tasks, Task Verification and Mentor Applications for every IG and cluster
- Lead of an IG (`{code} IGLead`): an edit row and a tasks row for each IG they lead, such as "Edit Web Development" and "Tasks: Web Development"
- Cluster IG Lead (`{cluster} ClusterIGLead`): an edit row and a verify row for each cluster they lead, such as "Edit Coder IGs" and "Verify Coder Tasks"
- All three also get Edit Events, Collaboration Invites and Edit Weekly Twitches, once each
- The general IG Cluster Lead role: no rows. The backend gives it no access, and the IG Lead now covers every cluster

**Management**
- Admin: 8 rows, and no Campus workspace
- Associate: Management, Short Links, Edit Weekly Twitches
- Fellow: Management, Short Links
- Appraiser, Discord Moderator, Tech Team: Management
- Anyone granted Push Notifications: Notifications

### Access gaps found
Fix 4 and the backend plan close these three:
- The lead of an IG can't open Edit Weekly Twitches, though a comment in `route-access.ts` says IG leads can.
- The IG Lead is allowed on the IG Tasks page but has no row for it, and the backend refuses them there.
- The general IG Cluster Lead role gets a Task Verification row, but the backend accepts only leads of a named cluster, so the page fails for them.

This plan does not change the rest:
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
- The sidebar never names the IG or cluster someone leads. The lead of an IG has to find their own group in the full list.
- The IG Lead should run every IG and cluster, but has no rows for IG tasks or task verification. Cluster leads have only Task Verification.
- Intern Leads get a Management workspace, but the only thing they can open through it is Manage Interns, a few clicks deep.
- "Campus & Regions" and "Mentoring" don't match the persona names.

## Fixes

### 1. Everything open by default
- Every workspace starts open. People can still close one, and it stays closed until they reload or open a page inside it.
- Delete `defaultOpenGroup`, which is no longer needed.
- A person with only one workspace still gets a plain heading without an arrow.
- Long sidebars, such as an Admin's, scroll to the current page's row on load.

### 2. Shared pages appear once, in the person's own workspace
- **Edit Events:** Campus for campus, zonal, district and campus IG leads and enablers, Mentor for mentors, Company for company owners, IG for all three IG roles.
- **Collaboration Invites:** Campus for Campus Leads, IG for all three IG roles.
- **Edit Weekly Twitches:** Campus for zonal and district leads, IG for all three IG roles.
- **Campus Score Review:** Campus for the Campus Activation Team, since it is their only page.
- Anyone with the Management hub keeps all of these, and the interest group tools, in Management, as now. Intern Leads don't count, because they no longer get the hub row.
- With several roles and no hub, the first match wins: Campus, Mentor, Company, then IG. The page is never listed twice.
- Notification senders have no workspace of their own, so Notifications stays in Management.
- Someone with an IG role who is also a Campus Lead gets Edit Events and Collaboration Invites in Campus, and Edit Weekly Twitches stays in IG. One who is also a Mentor gets Edit Events in Mentor, and the other two stay in IG.

### 3. Tidy the names and rows
- Name the workspaces "Campus Workspace" (was "Campus & Regions"), "Mentor Workspace" (was "Mentoring"), "Company Workspace", "Intern Workspace" and "IG Workspace" (new). "Management" keeps its name.
- Rename the "Campus" row to "Campus Dashboard", so it doesn't repeat its heading.
- No workspace has subheadings. Remove "Operations" and "Insights & partners" from Company, and show its rows as one list in the same order.
- Move Talent Pool into Company, as its first row. Its lock for unverified companies stays.
- Show Edit Problem Statements once, in Management, for an Admin who also owns a company.
- Show Zonal only to Zonal Campus Leads and District only to District Campus Leads. An Admin who also holds one of those roles keeps that row.
- Add the IG Workspace for the three IG roles. The name avoids repeating the common "Interest Groups" row. Fix 4 says what goes in it.
- Add a "Manage Interns" row to Intern for Intern Leads, opening the existing Manage Interns page. Hide their Management row, unless another role gives them the hub.

### 4. IG Workspace: one manager, and rows for each IG and cluster

**IG Lead, the IG manager**
- One plain list for every IG and cluster: Edit Interest Groups, IG Tasks, Task Verification, Mentor Applications, Edit Events, Collaboration Invites and Edit Weekly Twitches.
- Mentor Applications is a new row that opens the Mentor tab of the existing Role Verification page. The IG Lead sees only that tab, with only IG mentor applications. Admins already reach it through Management, so they don't get the row.
- IG Tasks lists the tasks of every active IG, and the existing Group filter narrows it.
- Task Verification lists the tasks IG leads submit in every cluster, and the existing cluster filter narrows it. Company and mentor tasks stay with Admins, so hide the submitter filter.

**Lead of an IG**
- Each IG they lead gets two rows, next to each other. The rows carry the IG's name, so no subheading is needed.
- "Edit Web Development" opens `/dashboard/edit-ig/{id}`, and "Tasks: Web Development" opens `/dashboard/ig-tasks?ig_id={id}`. Both links already work.
- The names and ids come from the existing `GET /api/v1/dashboard/ig/?scope=lead`, sorted by name. It returns only active IGs, so an inactive IG has no rows.
- While it loads, show skeleton rows. If it fails, show the general Edit Interest Groups and IG Tasks rows, so nobody loses access.

**Cluster IG Lead**
- Each cluster they lead gets two rows, next to each other.
- "Edit Coder IGs" opens `/dashboard/edit-ig?cluster=coder`, which lists only the IGs in that cluster. They can't open the edit page of an IG in another cluster.
- "Verify Coder Tasks" opens `/dashboard/management/tasks/task-verification?cluster=coder`.
- The cluster comes from the role name, so this needs no request. Names come from `IG_CLUSTER_LABELS`. The "others" cluster reads "Edit Other IGs" and "Verify Other Tasks".

**Long names**
- An IG name can be 75 characters, but a row fits about 23. The action comes first, so it still shows when the name is cut off.
- The full row title shows on hover, and screen readers always read it in full.

**Shared pages for leads**
- Edit Events, Collaboration Invites and Edit Weekly Twitches cover everything the person leads, so they appear once, after the IG and cluster rows.
- In Edit Weekly Twitches, they can add items, but Edit and Delete show only on items they added. Import and export are hidden. The IG Lead can change any item, as now.

**Inside the Edit IG page**
- Cluster leads can choose the leads of the IGs in their cluster, as the lead of an IG can for theirs.
- Leads of an IG or cluster can manage community partners. Edit and Delete show only when every IG the partner is linked to is one they manage.

**People with more than one of these roles**
- An IG Lead who also leads an IG or cluster sees only the manager list, because it already covers it.
- Someone who leads both an IG and a cluster sees the IG rows, then the cluster rows, then the shared pages.
- Anyone with the Management hub keeps the general rows in Management, as in fix 2, with no rows for single IGs or clusters.

## Implementation
1. `nav-config.ts`: new labels, move Talent Pool, and add a `sharedWith` list to the four shared rows. Limit the Zonal and District rows to their own lead roles. Add the IG Workspace and the Manage Interns row.
2. `nav-config.ts`: `groupManagementItems` picks one workspace for each shared row and drops rows that repeat the same link. Compare the full link, including `ig_id` and `cluster`, or a second IG's tasks row would be dropped as a repeat.
3. `nav-config.ts`: add a function that builds the IG and cluster rows from the led IGs and the role names. Give each row its own id, such as `ig-tasks-{id}`.
4. Remove the subheadings: delete `NavSubgroupId`, `NAV_SUBGROUP_LABELS` and every `subgroup` from `nav-config.ts`, and the code that draws them in `app-sidebar.tsx`. Nothing else uses them.
5. `use-filtered-nav.ts`: stop returning `defaultOpenGroup`. Load the led IGs with `useLeadInterestGroups`, only for people with a `{code} IGLead` role who aren't an IG Lead or hub staff. Import the hook file directly, as the company hook is, so the sidebar doesn't pull in the whole tasks feature. The hook shows an error toast when it fails, so add an option to turn that off here, because the sidebar is on every page.
6. `app-sidebar.tsx`: open by default, and scroll to the current row. Add the full row title as hover text, because today's tooltip only shows when the sidebar is collapsed. Locks, badges, the icon-only sidebar and the phone sidebar stay the same.
7. Current row: `findActiveHref` compares only paths, and the sidebar lights every row with the matching path, so two tasks rows would both light up. Also compare `ig_id` and `cluster` from the address, and light one row by its id. Reading the address this way needs a `Suspense` boundary, so check the production build.
8. `ig-tasks-view.tsx`, `task-verification-view.tsx` and the Edit Interest Groups list: keep the group or cluster filter in the address, so the lit row and the filter always match. Only IG Tasks reads it from the address today.
9. Edit Interest Groups list: for a cluster lead, show only the IGs whose `category` is one of their clusters, even without `?cluster=`.
10. `roles.ts`, `permissions.ts` and `route-access.ts`:
   - Cluster leads can open Edit Interest Groups, Edit Events, Collaboration Invites and Edit Weekly Twitches.
   - The IG Lead can open Task Verification, Edit Events, Collaboration Invites and Role Verification.
   - The lead of an IG can open Edit Weekly Twitches.
   - Give the same roles the matching `tasks:verify` and event permissions.
   - Remove the general IG Cluster Lead role from the Task Verification rules.
   - Correct the Weekly Twitches and IG Tasks comments to match.
11. `task-verification/page.tsx` and `weekly-twitches/page.tsx`: the same changes in their server checks.
12. `nav-groups.test.ts`: update the expected workspaces and replace the "starts open" tests. Add cases for:
    - mentor, campus lead, zonal lead, company owner, campus IG lead, Campus Activation Team, company co-admin, company mentor and mentor with a company
    - Admin with a company, Admin without the Zonal and District rows, Intern Lead, and Intern Lead with a hub role
    - IG Lead, lead of one IG, lead of two IGs, lead of one cluster, lead of two clusters, lead of an IG and a cluster, IG Lead who also leads an IG, and the general IG Cluster Lead
    - two tasks rows for two IGs are both kept, and only the open one lights up
13. `route-access.test.ts`: the new pages for each IG role, and the general IG Cluster Lead refused.
14. Check `company-nav-access.test.ts` still passes with Talent Pool moved.
15. `role-verification/page.tsx` and `mentor-verification-page.tsx`: let the IG Lead in, and show them only the list of IG mentor applications. Hide the other role tabs, the mentor roster, change requests, and assigning or deactivating mentors, and don't request their data.
16. Edit Weekly Twitches: for leads of an IG or cluster, load the ids of their own items from the new `media-content/mine/` endpoint, and show Edit and Delete only on those.
17. Community partners editor: hide Edit and Delete on partners linked to an IG the person doesn't manage. Each partner's `interest_groups` is already in the response.

### Release order
These rows work with today's backend, so they can ship first:
- Lead of an IG: the edit and tasks rows for each IG, Edit Events and Collaboration Invites.
- Cluster IG Lead: the verify row for each cluster.
- IG Lead: Edit Interest Groups and Edit Weekly Twitches.

The other IG rows must wait for the backend plan. Until then the backend refuses them or returns nothing.

## Decisions made (2 January 2027)
- Shared pages move into each person's own workspace (fix 2).
- The IG Lead is the IG manager, with full access to every IG page, cluster page and task.
- Leads of an IG, and cluster IG leads, get rows made from the IGs and clusters they lead.
- All three IG roles get Edit Events, Collaboration Invites and Edit Weekly Twitches.
- A cluster IG lead can edit only the IGs in their cluster, and can choose who leads them.
- Leads of an IG or cluster change only the Weekly Twitches they added. The IG Lead changes any.
- Leads of an IG or cluster can manage community partners.
- Only Admins and the IG Lead review IG mentor applications.
- Admins don't get an Intern workspace, and lose the Zonal and District rows. The pages still open by link, as the intern pages do.
- Every workspace heading ends in "Workspace", except Management.
- No subheadings inside any workspace, including IG and Company.
- All three IG roles get the IG Workspace, not Management.
- Intern Leads get Manage Interns inside Intern, not a Management workspace.
- Company owners stay without µJourney and Learning Circle. Co-admins and company mentors keep both.

## Still open from the last round
The code for the mobile topbar, bracketed counts, µJourney filter and Circle Health colours is written, and lint passes. These are left:
- Typecheck and tests have not been run to the end, because they were stopped.
- The topbar has not been checked in a browser yet.
- Circle Health's red "Inactive" badge is solid, while Active and Slow are soft tints. Make it a soft red to match.
