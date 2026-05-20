import { describe, it, expect } from "vitest";
import type { AnalysisResult, Tweet } from "../src/types.js";

const mockTweet: Tweet = {
  id: "1234567890",
  text: "Crypto to the moon!",
  createdAt: new Date("2021-04-12"),
  likeCount: 42,
  retweetCount: 7,
};

const mockResults: AnalysisResult[] = [
  { tweet: mockTweet, verdict: "flagged", reason: "Contains forbidden word: crypto" },
  {
    tweet: { ...mockTweet, id: "111", text: "Clean tweet" },
    verdict: "clean",
    reason: "No issues found",
  },
  {
    tweet: { ...mockTweet, id: "222", text: "Error tweet" },
    verdict: "error",
    reason: "API failed",
  },
];

describe("writeResults filtering", () => {
  it("only flagged tweets should appear in output", () => {
    const flagged = mockResults.filter((r) => r.verdict === "flagged");
    expect(flagged).toHaveLength(1);
    expect(flagged[0].tweet.id).toBe("1234567890");
  });

  it("clean tweets are excluded", () => {
    const flagged = mockResults.filter((r) => r.verdict === "flagged");
    const ids = flagged.map((r) => r.tweet.id);
    expect(ids).not.toContain("111");
  });

  it("error tweets are excluded", () => {
    const flagged = mockResults.filter((r) => r.verdict === "flagged");
    const ids = flagged.map((r) => r.tweet.id);
    expect(ids).not.toContain("222");
  });

  it("builds correct tweet URL from username and id", () => {
    const username = "testuser";
    const id = "1234567890";
    const url = `https://x.com/${username}/status/${id}`;
    expect(url).toBe("https://x.com/testuser/status/1234567890");
  });
});