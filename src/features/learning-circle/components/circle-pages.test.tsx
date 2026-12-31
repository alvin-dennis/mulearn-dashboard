import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  meeting: vi.fn(),
  invites: vi.fn(),
  respond: vi.fn(async () => undefined),
}));

vi.mock("../api/learning-circle.api", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getMeetingDetail: mocks.meeting,
  getCircleDetail: vi.fn(async () => ({
    id: "c1",
    title: "Figma Fridays",
    ig: "UI UX",
    created_by: { muid: "lead@mulearn", full_name: "Lead" },
  })),
  getCircleMembers: vi.fn(async () => ({
    owner: { muid: "lead@mulearn", full_name: "Lead" },
    members: [{ id: "u1", muid: "me@mulearn", full_name: "Me" }],
  })),
  getCircleMeetings: vi.fn(async () => []),
  getUserCircles: vi.fn(async () => []),
  getMyPendingInvites: mocks.invites,
  respondToInviteByLink: mocks.respond,
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/features/auth", () => ({
  useUserInfo: () => ({ data: { muid: "me@mulearn" } }),
}));

import { MeetingDetailView } from "./meeting-detail-view";
import { PendingInvites } from "./pending-invites";

const MEETING = {
  id: "m1",
  title: "Redesign a bus ticket",
  description: "Bring one ticket",
  mode: "online",
  meet_place: "Google Meet",
  meet_link: null,
  meet_time: "2030-01-01T12:30:00Z",
  ig: "UI UX",
  is_report_needed: false,
  report_description: null,
  coord_x: 0,
  coord_y: 0,
  duration: 1,
  is_started: false,
  is_ended: false,
  is_member: true,
  is_recurring: true,
  recurrence_type: "weekly",
  recurrence: 5,
  meet_code: null,
  created_by_id: "u9",
  attendees: [],
};

function renderPage(page: React.ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(<QueryClientProvider client={client}>{page}</QueryClientProvider>);
}

const meetingPage = <MeetingDetailView meetingId="m1" circleId="c1" />;

beforeEach(() => vi.clearAllMocks());

describe("MeetingDetailView", () => {
  it("offers RSVP before the start and names the weekday", async () => {
    mocks.meeting.mockResolvedValue(MEETING);
    renderPage(meetingPage);
    expect(await screen.findByRole("button", { name: "RSVP" })).toBeVisible();
    expect(screen.getByText("Weekly on Friday")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Join Meeting" })).toBeNull();
  });

  it("offers Join while the meeting is running", async () => {
    mocks.meeting.mockResolvedValue({ ...MEETING, is_started: true });
    renderPage(meetingPage);
    expect(
      await screen.findByRole("button", { name: "Join Meeting" }),
    ).toBeVisible();
    expect(screen.queryByRole("button", { name: "RSVP" })).toBeNull();
  });

  it("sends people who aren't members to the circle", async () => {
    mocks.meeting.mockResolvedValue({ ...MEETING, is_member: false });
    renderPage(meetingPage);
    expect(
      await screen.findByRole("link", { name: "Go to Circle" }),
    ).toHaveAttribute("href", "/dashboard/learning-circle/c1");
    expect(screen.queryByRole("button", { name: "RSVP" })).toBeNull();
  });

  it("shows an error with a retry instead of loading forever", async () => {
    mocks.meeting.mockRejectedValue(new Error("down"));
    renderPage(meetingPage);
    expect(await screen.findByText("This meeting didn't load")).toBeVisible();
  });
});

describe("PendingInvites", () => {
  it("accepts an invite that has no sender", async () => {
    mocks.invites.mockResolvedValue([
      {
        link_id: "l1",
        circle_id: "c2",
        circle_title: "Build with Next",
        ig: "Web Development",
        invited_by: null,
        created_at: "2026-12-28T00:00:00Z",
      },
    ]);
    renderPage(<PendingInvites />);
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Accept invite to Build with Next",
      }),
    );
    await waitFor(() =>
      expect(mocks.respond).toHaveBeenCalledWith("l1", { action: "accept" }),
    );
  });

  it("doesn't call a failed request an empty list", async () => {
    mocks.invites.mockRejectedValue(new Error("down"));
    renderPage(<PendingInvites />);
    expect(
      await screen.findByText("Your invitations didn't load"),
    ).toBeVisible();
    expect(screen.queryByText("No pending invitations")).toBeNull();
  });
});
