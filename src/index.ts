import "dotenv/config";
import { loadConfig } from "./config.js";
import { parseArchive } from "./parser.js";
import { analyseTweets } from "./analyser.js";

const config = await loadConfig("config.json");
const tweets = await parseArchive(config.archivePath);

console.log(`Loaded ${tweets.length} tweets\n`);

const results = await analyseTweets(tweets, config);

results.forEach((r) => {
  console.log(`[${r.verdict.toUpperCase()}] ${r.tweet.text.slice(0, 60)}`);
  console.log(`  Reason: ${r.reason}\n`);
});