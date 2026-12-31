import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/api";
import { updateChannels } from "./channels.api";

vi.mock("@/api", () => ({ apiClient: { put: vi.fn() } }));

describe("updateChannels", () => {
  beforeEach(() => vi.clearAllMocks());

  // Sending the row id as discord_id overwrote the channel's real Discord ID.
  it("puts the channel id in the address and the Discord ID in the body", async () => {
    await updateChannels({
      id: "row-id",
      name: "announcements",
      discord_id: "1234567890",
    });
    expect(apiClient.put).toHaveBeenCalledWith(
      "/api/v1/dashboard/channels/row-id/",
      { name: "announcements", discord_id: "1234567890" },
      expect.anything(),
    );
  });
});
