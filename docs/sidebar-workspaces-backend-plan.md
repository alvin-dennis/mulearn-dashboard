# Backend plan: IG manager, IG leads and cluster IG leads

Status: plan only. No code has changed. The code is in the `mulearnbackend` repo, read at commit `db8f350a` (31 December 2026). The frontend part is in [sidebar-workspaces-plan.md](./sidebar-workspaces-plan.md).

## What each role should do

**IG Lead (`IG Lead`), the IG manager**
- Everything below, for every IG and every cluster.
- Edit and delete anyone's Weekly Twitches, as now.
- Review IG mentor applications. Only Admins and the IG Lead can.

**Lead of an IG (`{code} IGLead`)**
- Edit their own IG, including its leads list, and manage its tasks.
- Create events and answer invites for their own IG.
- Add Weekly Twitches, and edit or delete only the ones they added.
- Manage the community partners of their own IG.
- No longer review mentor applications.

**Cluster IG Lead (`{cluster} ClusterIGLead`)**
- Edit the IGs in their cluster, including who leads them, and no others. A Coder lead edits only Coder IGs.
- Review the tasks IG leads submit in their cluster, as now.
- Create events and answer invites for the IGs in their cluster.
- Add Weekly Twitches, and edit or delete only the ones they added.
- Manage the community partners of the IGs in their cluster.

An IG's cluster is its `category` (`coder`, `maker`, `creative`, `manager` or `others`). The general "IG Cluster Lead" role isn't in `RoleType` and has no access today. It stays that way.

## Audit: what works today

**Edit an IG** (`api/dashboard/ig/dash_ig_view.py`, `_can_view_ig` and `_can_manage_ig`)
- IG Lead: yes, every IG. Lead of an IG: yes, only theirs. Cluster lead: **no**.
- IG images (`utils/media_purposes.py`) and impact projects (`impact_project_view.py`) use the same `_can_manage_ig` check, so they follow it.

**IG tasks** (`api/dashboard/ig/task_views.py`)
- IG Lead: **no**, every call returns 403. `test_ig_tasks.py` checks for that on purpose. Lead of an IG: yes.
- The list of led IGs, `GET /dashboard/ig/?scope=lead`, also refuses the IG Lead.

**Task review** (`api/dashboard/task/dash_task_view.py`, pending list and review)
- IG Lead: **no**. Cluster lead: yes, only tasks IG leads submitted in their cluster.
- Nobody can review a task they created or submitted. This stays.

**Events** (`api/dashboard/events/manage_views.py` and `meta_views.py`)
- IG Lead: may create events, but the create form offers them **no IGs**. Lead of an IG: yes. Cluster lead: **no**.

**Event invites** (`manage_views.py`, `_caller_can_respond` and the pending invites list)
- IG Lead: **no**. Lead of an IG: yes. Cluster lead: **no**.

**Company collaboration invites** (`api/dashboard/company/collaboration_views.py`, `_can_respond_as_target` and the incoming list)
- IG Lead: **no**. Lead of an IG: yes. Cluster lead: **no**.

**Weekly Twitches** (`api/dashboard/media_content/views.py`)
- IG Lead: yes. Lead of an IG: **no**. Cluster lead: **no**.
- Each item stores who added it (`created_by`), but the API never returns it.

**Community partners** (`api/dashboard/community_partner/views.py`)
- IG Lead: yes. Lead of an IG: **no**. Cluster lead: **no**.
- The Edit IG page already shows the partners section to leads of an IG, so their saves fail today.
- One partner can be linked to several IGs.

**Mentor applications** (`api/dashboard/mentor/mentor_views.py`)
- The list and details are Admin only. Approving is open to Admins, and for IG mentors also to someone who leads every IG in the application (`_can_verify`, `_is_ig_lead_of`).
- IG Lead: **no**. Lead of an IG: can approve through the API, but has no list to find applications in.
- Company mentor applications are approved by the company owner. This stays.

## Problems to fix in the same work

1. **High: a lead can change an IG's locked fields.** The dashboard locks these fields for everyone except Admins, but the `PATCH` endpoint accepts `name`, `code`, `category` and `status` from anyone who may edit the IG. With cluster access, a lead could change an IG's `category` and move it out of its cluster. Changing `code` is worse: lead access is matched on it.
2. **High: events for an IG aren't checked against the creator.** Creating a `GLOBAL_IG` event checks the chosen IG only for people who are just mentors. Anyone else allowed to create events can send any IG's id.
3. **Medium: a mentor who leads an IG is treated as only a mentor.** The create check looks only at fixed roles, so their `{code} IGLead` role doesn't count, and an event for the IG they lead is refused.
4. **Medium: the same rule is written in many places.** IG access is worked out separately in the IG, task, event and collaboration code, so they already disagree.

## Design

### One place for the rule

Add `utils/ig_access.py`. Everything takes the roles from `JWTUtils.fetch_role`, which are already read from the database and include only verified, active roles.

```python
def is_ig_manager(roles) -> bool: ...      # Admin or "IG Lead"
def led_ig_codes(roles) -> set[str]: ...   # {"WEBDEV"} from "WEBDEV IGLead"
def led_clusters(roles) -> set[str]: ...   # {"coder"} from "coder ClusterIGLead"
def has_ig_access(roles) -> bool: ...      # any of the three
def can_manage_ig(roles, ig) -> bool: ...  # manager, its own lead, or its cluster's lead
def manageable_igs(roles): ...             # InterestGroup queryset with the same rule
```

- Match role endings with the leading space: `" IGLead"` and `" ClusterIGLead"`. `"WEBDEV CampusIGLead"` must match neither.
- Compare clusters in lower case, as the task code does now.
- `can_manage_ig` and `manageable_igs` must always agree. A test checks this.

### Changes by area

**1. IG pages**, `dash_ig_view.py`
- `_can_manage_ig` calls `can_manage_ig`. Images and impact projects then follow without changes.
- `_can_view_ig` also allows cluster leads.
- `PATCH /dashboard/ig/get/{id}/`: refuse a change to `name`, `code`, `category` or `status` unless the caller is an Admin, matching the dashboard. The dashboard may send these fields unchanged, so compare values and refuse only a real change.
- Creating, deleting, activating and deactivating an IG, and the full `PUT`, stay with Admin and IG Lead.

**2. IG tasks**, `utils/task_verification.py`
- `get_user_ig_lead_codes`, `get_user_ig_lead_igs` and `is_ig_lead_for_ig` treat a verified IG Lead as the lead of every active IG.
- The views in `task_views.py`, and `?scope=lead`, then work for the IG Lead without changes.
- Use the IG Lead role only, not Admin, so an Admin's access here doesn't change.
- Cluster leads don't get IG Tasks, because they review those tasks.

**3. Task review**, `utils/task_verification.py`
- `get_user_cluster_lead_categories` returns every IG category for a verified IG Lead. The list, review and history views then work without changes.
- The IG Lead gets the same limits as a cluster lead: only tasks IG leads submitted, not their own, and no Admin-only karma settings.
- `notify_cluster_leads_for_task`: when a cluster has no lead, notify IG Leads, and Admins only if there are none.

**4. Events**, `manage_views.py` and `meta_views.py`
- `_can_create_event` also allows cluster leads.
- The create form's `can_create_as_ig` uses `manageable_igs`, so each role is offered exactly its own IGs. Admins are offered no IGs there today, so leave their list as it is.
- On create, and on edit when the organiser changes, a `GLOBAL_IG` event needs `can_manage_ig` for that IG, or an active mentor link to it. Admins are always allowed.
- Count `{code} IGLead` and `{cluster} ClusterIGLead` when deciding whether someone is only a mentor.
- Edit Events keeps listing only events the person created or co-owns.

**5. Invites**, `manage_views.py` and `collaboration_views.py`
- `_caller_can_respond` and `_can_respond_as_target` use `can_manage_ig` for IG invites. Campus and company invites stay the same.
- Both pending lists filter IG invites with `manageable_igs`.
- Admins can answer event invites but not company ones today. Keep that: check for the Admin role before using the helper in `collaboration_views.py`.

**6. Weekly Twitches**, `media_content/views.py`
- The create, edit and delete views repeat the same five fixed roles: Admin, Associate, IG Lead, and the zonal and district leads. Replace them with one shared check. Those five roles keep full access.
- Leads of an IG and cluster leads can create. They can edit or delete an item only when its `created_by` is them. Otherwise return 403.
- `RoleRequired` only takes fixed role names, so this needs a small decorator of its own, plus the owner check after the item is loaded.
- Someone who also holds one of the five roles keeps full access.
- CSV import and export stay with the five roles.
- **New endpoint**, `GET /dashboard/media-content/mine/`: needs a login and returns the ids of the items the caller added. The dashboard uses it to show Edit and Delete only on those. The public lists can't say this, because they never check who is asking, and adding `created_by` to them would show user ids to everyone.
- Reading stays public. Who can send announcements to everyone stays the same.

**7. Community partners**, `community_partner/views.py`
- Admin, Associate and IG Lead keep full access.
- Leads of an IG and cluster leads can add a partner linked to at least one IG, and only to IGs in `manageable_igs`.
- They can edit or delete a partner only when every IG it is linked to is one they manage. Otherwise one IG's lead could change or remove a partner another IG also uses.
- Saving `interest_groups` replaces all of a partner's links, so check the new list as well as the current one.

**8. Mentor applications**, `mentor_views.py`
- `_can_verify`: for IG mentor applications, allow Admins and the IG Lead. Delete `_is_ig_lead_of`, and the mention of it in a `collaboration_views.py` comment.
- `MentorListAPI` and `MentorDetailAPI`: also allow the IG Lead, but return only IG mentor applications. The list must apply this even when `mentor_tier` asks for another tier.
- Campus and other mentor applications stay Admin only. Company ones stay with the company owner.
- The mentor roster, change requests, assigning mentors and revoking mentors stay as they are.
- Nobody can approve their own application. This stays.

### No database change
The roles already exist: `alter-1.65.py` adds the five cluster roles. No migration is needed. There is one new endpoint, for Weekly Twitches, and existing response shapes stay the same.

## Tests

- **New `utils/tests/test_ig_access.py`:** every role against an IG they lead, one in their cluster, and one outside it. Include `CampusIGLead`, two clusters at once, and the general "IG Cluster Lead" refused.
- **`api/dashboard/ig/tests/test_ig_tasks.py`:** the IG Lead case currently expects 403. Change it to expect every active IG, and keep the other refusals in that test.
- **IG editing:** a Coder lead edits a Coder IG, is refused a Maker IG, and can't change `category`, `code`, `name` or `status`. An unchanged value is accepted.
- **Task review:** the IG Lead reviews tasks in every cluster, is refused their own, and doesn't see company or mentor tasks.
- **Events:** each role is offered only its own IGs, and is refused another IG's id on create. A mentor who leads an IG can create its event.
- **Invites:** each role sees and answers only its own IGs' invites, in both the event and company lists.
- **Leads list:** a Coder lead can add and remove leads of a Coder IG, and is refused for a Maker IG.
- **Weekly Twitches:** the IG Lead edits and deletes anyone's items. Leads of an IG or cluster can add items and change their own, and are refused anyone else's. A learner and a campus IG lead can't add any. `mine/` returns only the caller's items, and refuses signed-out callers.
- **Community partners:** a lead manages a partner linked only to their IGs, and is refused one shared with another IG, one linked to no IG, and adding an IG they don't manage.
- **Mentor applications:** the IG Lead lists, opens and approves IG mentor applications, and no other tier. The lead of an IG and cluster leads are refused. In `test_verify_scope.py`, replace the tests that let the lead of an IG approve, and keep the ones about an application changing during review.

## Build order

1. `utils/ig_access.py` and its tests.
2. IG pages, with the locked fields in the same change. Cluster access must not ship without them.
3. IG tasks and task review.
4. Events and invites.
5. Weekly Twitches and community partners.
6. Mentor applications.
7. Release the backend, then the frontend rows that depend on it.

## Decisions made (2 January 2027)

1. **Weekly Twitches:** leads of an IG or cluster change only the items they added. The IG Lead still changes any.
2. **Choosing leads:** a cluster lead can choose the leads of the IGs in their cluster. Saving the leads list gives and removes the `{code} IGLead` role.
3. **Community partners:** leads of an IG and cluster leads can manage them too. Limiting them to partners of their own IGs is this plan's choice, to match the rule for editing IGs.
4. **Mentor applications:** only Admins and the IG Lead review IG mentor applications. Leads of a single IG lose the access they have today.

## Not checked
- I read the code but didn't run the backend or its tests.
- I didn't check which of these roles are held by real people, so check who has "IG Lead" before release. They all get the wider access.
