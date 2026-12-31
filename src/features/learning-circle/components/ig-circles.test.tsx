import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ getCircles: vi.fn() }));

vi.mock("../api/learning-circle.api", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getCircles: mocks.getCircles,
  getMyPendingInvites: vi.fn(async () => []),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
}));
vi.mock("@/features/profile", () => ({
  useInterestGroupsList: () => ({
    data: { interestGroup: [{ id: "ig-1", name: "Web Dev" }] },
  }),
  useUserProfile: () => ({ data: undefined }),
}));

import { IgCircleList } from "./ig-circle-list";
import { IgLearningCircles } from "./ig-learning-circles";

function respondWith(count: number) {
  mocks.getCircles.mockImplementation(
    async ({
      page = 1,
      perPage = 12,
    }: {
      page?: number;
      perPage?: number;
    }) => ({
      circles: Array.from(
        { length: Math.min(perPage, count - (page - 1) * perPage) },
        (_, i) => ({
          id: `c${page}-${i}`,
          title: `Circle ${page}-${i}`,
          ig: "Web Dev",
          org: null,
          total_members: 0,
          member_info: [],
          status: "not_joined",
        }),
      ),
      pagination: { count, totalPages: Math.ceil(count / perPage) },
    }),
  );
}

function renderWithClient(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

beforeEach(() => {
  mocks.getCircles.mockReset();
});

describe("IgLearningCircles", () => {
  it("pages the group's circles 10 at a time and links to its full list", async () => {
    respondWith(40);
    renderWithClient(<IgLearningCircles igId="ig-1" />);

    expect(
      await screen.findAllByRole("link", { name: /^Circle 1-/ }),
    ).toHaveLength(10);
    expect(screen.getByRole("link", { name: "View all" })).toHaveAttribute(
      "href",
      "/dashboard/interest-groups/ig-1/learning-circles",
    );
    expect(mocks.getCircles).toHaveBeenCalledWith(
      expect.objectContaining({ ig: "ig-1", page: 1, perPage: 10 }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Go to next page" }));
    expect(
      await screen.findByRole("link", { name: "Circle 2-0" }),
    ).toBeInTheDocument();
  });

  it("says so when the group has no circles", async () => {
    respondWith(0);
    renderWithClient(<IgLearningCircles igId="ig-1" />);

    expect(
      await screen.findByText("No circles in this group yet"),
    ).toBeInTheDocument();
  });
});

/** The card's title link; its button also holds the title, for screen readers. */
const findCircle = (name: string) => screen.findByRole("link", { name });

const openTab = (name: RegExp) =>
  // Radix tabs switch on mouse down, not on click.
  fireEvent.mouseDown(screen.getByRole("tab", { name }), { button: 0 });

describe("IgCircleList", () => {
  it("filters and paginates through the backend, restarting at page 1", async () => {
    respondWith(30);
    renderWithClient(<IgCircleList igId="ig-1" />);
    const next = () => screen.findByRole("button", { name: "Go to next page" });

    fireEvent.click(await next());
    await findCircle("Circle 2-0");

    openTab(/^Pending/);
    await waitFor(() =>
      expect(mocks.getCircles).toHaveBeenLastCalledWith(
        expect.objectContaining({ ig: "ig-1", status: "pending", page: 1 }),
      ),
    );

    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "react" },
    });
    await waitFor(() =>
      expect(mocks.getCircles).toHaveBeenLastCalledWith(
        expect.objectContaining({
          ig: "ig-1",
          status: "pending",
          search: "react",
          page: 1,
        }),
      ),
    );
  });

  it("keeps focus on Next while loading and on the last page, ignoring clicks", async () => {
    respondWith(18);
    renderWithClient(<IgCircleList igId="ig-1" />);
    const next = await screen.findByRole("button", { name: "Go to next page" });

    next.focus();
    fireEvent.click(next);
    await waitFor(() => expect(next).toHaveAttribute("aria-disabled", "true"));
    // jsdom keeps focus on natively disabled buttons, so check that directly.
    expect(next).not.toBeDisabled();

    await findCircle("Circle 2-0");
    expect(next).toHaveFocus();
    expect(next).not.toBeDisabled();

    const calls = mocks.getCircles.mock.calls.length;
    fireEvent.click(next);
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(mocks.getCircles).toHaveBeenCalledTimes(calls);
  });

  it("starts at page 1 again when returning to an earlier filter", async () => {
    respondWith(30);
    renderWithClient(<IgCircleList igId="ig-1" />);

    fireEvent.click(
      await screen.findByRole("button", { name: "Go to next page" }),
    );
    await findCircle("Circle 2-0");

    openTab(/^Pending/);
    await findCircle("Circle 1-0");
    openTab(/^All/);

    expect(await findCircle("Circle 1-0")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Circle 2-0" })).toBeNull();
  });
});
