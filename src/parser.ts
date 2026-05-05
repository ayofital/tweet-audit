import { readFile } from "fs/promises";
import type { RawTweet, Tweet } from "./types.js";

// Archive Parser 
export async function parseArchive(archivePath: string): Promise<Tweet[]> {
    const raw = await readFile(archivePath, "utf-8");
    const json = stripArchiveWrapper(raw);
    const rawTweets: RawTweet[] = JSON.parse(json);
    return rawTweets.map(normalizeTweet);
}

// Strip the "window.YTD.tweets.part0 = " prefix
function stripArchiveWrapper(raw: string): string {
    const assignmentIndex = raw.indexOf("=");
    if (assignmentIndex === -1) {
        throw new Error("Invalid archive format: could not find assignment operator");
    }
    return raw.slice(assignmentIndex + 1).trim();
}

// Convert RawTweet to Tweet
function normalizeTweet(raw: RawTweet): Tweet {
    return {
        id: raw.tweet.id_str,
        text: raw.tweet.full_text,
        createdAt: new Date(raw.tweet.created_at),
        likeCount: parseInt(raw.tweet.favorite_count, 10),
        retweetCount: parseInt(raw.tweet.retweet_count, 10),
    };
}