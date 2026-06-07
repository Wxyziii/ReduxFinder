import { describe, expect, it } from "vitest";
import { buildFocusedSearchQueries, extractInviteUrls, isNoisySearchResult } from "./searchService";

describe("extractInviteUrls", () => {
  it("extracts and deduplicates Discord invite URLs from search result fields", () => {
    expect(
      extractInviteUrls(
        "Redux visuals discord.gg/redux123",
        "Mirror at https://discord.com/invite/redux123 and discord.gg/redux123",
        "https://example.com"
      )
    ).toEqual(["https://discord.gg/redux123", "https://discord.com/invite/redux123"]);
  });

  it("ignores non-Discord links", () => {
    expect(extractInviteUrls("https://example.com/invite/redux123", "no invite here")).toEqual([]);
  });
});

describe("buildFocusedSearchQueries", () => {
  it("adds Discord invite and Russian modding searches", () => {
    const queries = buildFocusedSearchQueries("rage mp redux", ["reshade"]);
    expect(queries.length).toBeGreaterThanOrEqual(3);
    expect(queries.join(" ")).toContain("discord.gg");
    expect(queries.join(" ")).toContain("дискорд");
    expect(queries.join(" ")).toContain("discord server GTA 5 graphics mod");
    expect(queries.join(" ")).toContain("-site:youtube.com");
  });
});

describe("isNoisySearchResult", () => {
  it("filters video/social platforms that usually are not invite sources", () => {
    expect(isNoisySearchResult({ title: "Video", url: "https://www.youtube.com/watch?v=123", snippet: "redux" })).toBe(true);
    expect(isNoisySearchResult({ title: "Forum", url: "https://example.com/post", snippet: "discord.gg/redux123" })).toBe(false);
  });
});
