import type { InterestGroupDetail } from "@/features/interest-groups/schemas";
import type { InterestGroupCreate } from "../schemas";

type GroupPerson = NonNullable<InterestGroupDetail["leads"]>[number];

export interface TeamPerson {
  muid: string;
  name: string;
  picture?: string | null;
  email?: string | null;
  socials?: GroupPerson["socials"];
}

export interface BlogEntry {
  key: string;
  title: string;
  url: string;
}

export interface FollowEntry {
  key: string;
  name: string;
  designation: string;
  twitter: string;
}

export const TEAM_ROLES = {
  leads: "IG Lead",
  mentors: "Mentor",
  thinktank: "Think Tank",
} as const;
export type TeamRole = keyof typeof TEAM_ROLES;

/** Everything the edit page can change, before it is saved. */
export interface GroupDraft extends Record<TeamRole, TeamPerson[]> {
  name: string;
  code: string;
  category: string;
  about: string;
  resource: string;
  officeHours: string;
  prerequisites: string[];
  careerOpportunities: string[];
  topBlogs: BlogEntry[];
  peopleToFollow: FollowEntry[];
}

function toTeam(people?: Partial<GroupPerson>[] | null): TeamPerson[] {
  return (people ?? []).flatMap((person) =>
    person.muid
      ? [
          {
            muid: person.muid,
            name: person.full_name || person.muid,
            picture: person.profile_pic,
            email: person.email,
            socials: person.socials,
          },
        ]
      : [],
  );
}

export function toDraft(group: InterestGroupDetail): GroupDraft {
  return {
    name: group.name,
    code: group.code ?? "",
    category: group.category ?? "",
    about: group.about ?? "",
    resource: group.resource ?? "",
    officeHours: group.office_hours ?? "",
    prerequisites: group.prerequisites ?? [],
    careerOpportunities: group.career_opportunities ?? [],
    topBlogs: (group.top_blogs ?? []).map((blog, index) => ({
      key: `blog-${index}`,
      ...blog,
    })),
    peopleToFollow: (group.people_to_follow ?? []).map((person, index) => ({
      key: `follow-${index}`,
      name: person.name,
      designation: person.designation ?? "",
      twitter: person.twitter ?? "",
    })),
    leads: toTeam(group.leads),
    mentors: toTeam(group.mentors),
    thinktank: toTeam(group.thinktank),
  };
}

const toMuids = (people: TeamPerson[]) => people.map(({ muid }) => ({ muid }));

/** The same request body the edit dialog sends. */
export function toPayload(
  draft: GroupDraft,
  group: InterestGroupDetail,
): InterestGroupCreate {
  return {
    name: draft.name,
    code: draft.code,
    category: draft.category as InterestGroupCreate["category"],
    about: draft.about,
    resource: draft.resource,
    office_hours: draft.officeHours,
    prerequisites: draft.prerequisites,
    career_opportunities: draft.careerOpportunities,
    top_blogs: draft.topBlogs.map(({ title, url }) => ({ title, url })),
    people_to_follow: draft.peopleToFollow.map(
      ({ name, twitter, designation }) => ({ name, twitter, designation }),
    ),
    leads: toMuids(draft.leads),
    mentors: toMuids(draft.mentors),
    thinktank:
      draft.thinktank.length > 0
        ? toMuids(draft.thinktank)
        : (group.thinktank ?? []),
  };
}
