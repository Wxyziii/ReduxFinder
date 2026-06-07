import { describe, expect, it } from "vitest";
import { mapCheckedInviteStatus, normalizeInviteCode } from "./inviteService";

describe("normalizeInviteCode", () => {
  it("normalizes supported Discord invite inputs", () => {
    expect(normalizeInviteCode("discord.gg/redux123")).toBe("redux123");
    expect(normalizeInviteCode("https://discord.com/invite/redux-visuals?utm=1")).toBe("redux-visuals");
    expect(normalizeInviteCode("discordapp.com/invite/abcDEF")).toBe("abcDEF");
    expect(normalizeInviteCode("rawCode42")).toBe("rawCode42");
  });

  it("rejects unsupported invite formats", () => {
    expect(() => normalizeInviteCode("https://example.com/not-discord")).toThrow("Unsupported Discord invite format.");
  });
});

describe("mapCheckedInviteStatus", () => {
  it("marks a guild as joined when OAuth guilds include it", () => {
    expect(mapCheckedInviteStatus({ guildId: "guild-1", joinedGuildIds: new Set(["guild-1"]), hasExistingInviteForGuild: false })).toBe("joined");
  });

  it("marks duplicate when another invite already exists for the same guild", () => {
    expect(mapCheckedInviteStatus({ guildId: "guild-2", joinedGuildIds: new Set(), hasExistingInviteForGuild: true })).toBe("duplicate");
  });

  it("marks valid when guild is new and not already joined", () => {
    expect(mapCheckedInviteStatus({ guildId: "guild-3", joinedGuildIds: new Set(), hasExistingInviteForGuild: false })).toBe("valid");
  });
});
