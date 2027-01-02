import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useUserInfo } from "@/features/auth/hooks/use-session";
import type { WhatsNewRelease } from "@/lib/whats-new";
import { DashboardOverlays } from "./dashboard-overlays";

vi.mock("@/features/auth/hooks/use-session", () => ({ useUserInfo: vi.fn() }));

const DAY_MS = 24 * 60 * 60 * 1000;
const daysAgo = (days: number) =>
  new Date(Date.now() - days * DAY_MS).toISOString();

const RELEASE: WhatsNewRelease = {
  version: "5.9.0",
  highlights: [{ title: "Leaderboard search", text: "Search students." }],
  changeCount: 15,
};

const onSeen = vi.fn(async () => {});

function overlays(
  joined: string | null,
  release: WhatsNewRelease | null = RELEASE,
) {
  vi.mocked(useUserInfo).mockReturnValue({
    data: joined === null ? undefined : { joined },
  } as never);
  return <DashboardOverlays release={release} onWhatsNewSeen={onSeen} />;
}

const popup = () => screen.queryByRole("dialog");

describe("What's New", () => {
  beforeEach(() => vi.clearAllMocks());

  it("waits for the join date, then stays shut for a new account", () => {
    const { rerender } = render(overlays(null));
    expect(popup()).toBeNull();
    rerender(overlays(daysAgo(2)));
    expect(popup()).toBeNull();
    expect(onSeen).not.toHaveBeenCalled();
  });

  it("opens for an older account and closes on Got it", () => {
    render(overlays(daysAgo(8)));
    expect(popup()).toBeInTheDocument();
    expect(screen.getByText("Leaderboard search")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "See all 15 changes" }),
    ).toHaveAttribute("href", "/dashboard/changelog");
    fireEvent.click(screen.getByRole("button", { name: "Got it" }));
    expect(popup()).toBeNull();
  });

  it("is saved as seen on opening, and stays open when that re-renders it", () => {
    const { rerender } = render(overlays(daysAgo(8)));
    expect(onSeen).toHaveBeenCalledWith("5.9.0");
    rerender(overlays(daysAgo(8), null));
    expect(popup()).toBeInTheDocument();
  });

  it("stays shut when there is nothing to announce", () => {
    render(overlays(daysAgo(8), null));
    expect(popup()).toBeNull();
  });

  it("treats an unreadable join date as an old account", () => {
    render(overlays("not a date"));
    expect(popup()).toBeInTheDocument();
  });
});
