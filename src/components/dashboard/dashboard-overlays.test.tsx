import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useUserInfo } from "@/features/auth/hooks/use-session";
import { DashboardOverlays } from "./dashboard-overlays";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/features/auth/hooks/use-session", () => ({ useUserInfo: vi.fn() }));

const DAY_MS = 24 * 60 * 60 * 1000;
const daysAgo = (days: number) =>
  new Date(Date.now() - days * DAY_MS).toISOString();

const onSeen = vi.fn(async () => {});

function overlays(joined: string | null) {
  vi.mocked(useUserInfo).mockReturnValue({
    data: joined === null ? undefined : { joined },
  } as never);
  return (
    <DashboardOverlays
      entry={{ title: "5.8.1", body: "Round photos", hash: "abc" }}
      whatsNewOpen
      onWhatsNewSeen={onSeen}
      onWhatsNewDismiss={async () => {}}
    />
  );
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
    fireEvent.click(screen.getByRole("button", { name: "Got it" }));
    expect(popup()).toBeNull();
  });

  it("treats an unreadable join date as an old account", () => {
    render(overlays("not a date"));
    expect(popup()).toBeInTheDocument();
  });
});
