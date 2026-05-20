import { describe, it, expect } from "vitest";
import { stripArchiveWrapper, normalizeTweet } from "../src/parser.js";
import type { RawTweet } from "../src/types.js";

// stripArchiveWrapper

describe("stripArchiveWrapper", () => {
  it("strips the window.YTD prefix and returns valid JSON string", () => {
    const input = `window.YTD.tweets.part0 = [{"tweet": {"id_str": "123"}}]`;
    const result = stripArchiveWrapper(input);
    expect(result).toBe(`[{"tweet": {"id_str": "123"}}]`);
  });

  it("throws if there is no assignment operator", () => {
    const input = `this has no equals sign`;
    expect(() => stripArchiveWrapper(input)).toThrow(
      "Invalid archive format: could not find assignment operator"
    );
  });

  it("trims whitespace around the JSON", () => {
    const input = `window.YTD.tweets.part0 =   [1, 2, 3]  `;
    const result = stripArchiveWrapper(input);
    expect(result).toBe("[1, 2, 3]");
  });
});

// normalizeTweet 

describe("normalizeTweet", () => {
  const raw: RawTweet = {
    tweet: {
      id_str: "9876543210",
      full_text: "Hello world",
      created_at: "Mon Apr 12 10:30:00 +0000 2021",
      favorite_count: "42",
      retweet_count: "7",
    },
  };

  it("maps id_str to id", () => {
    const tweet = normalizeTweet(raw);
    expect(tweet.id).toBe("9876543210");
  });

  it("maps full_text to text", () => {
    const tweet = normalizeTweet(raw);
    expect(tweet.text).toBe("Hello world");
  });

  it("converts favorite_count string to a number", () => {
    const tweet = normalizeTweet(raw);
    expect(tweet.likeCount).toBe(42);
    expect(typeof tweet.likeCount).toBe("number");
  });

  it("converts retweet_count string to a number", () => {
    const tweet = normalizeTweet(raw);
    expect(tweet.retweetCount).toBe(7);
  });

  it("converts created_at string to a Date object", () => {
    const tweet = normalizeTweet(raw);
    expect(tweet.createdAt).toBeInstanceOf(Date);
    expect(isNaN(tweet.createdAt.getTime())).toBe(false);
  });
});