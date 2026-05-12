import "dotenv/config";
import { loadConfig } from "./config.js";
import { parseArchive } from "./parser.js";
import { analyseTweets } from "./analyser.js";
import { writeResults } from "./writer.js";

const config = await loadConfig("config.json");
const tweets = await parseArchive(config.archivePath);

console.log(`Loaded ${tweets.length} tweets\n`);

const results = await analyseTweets(tweets, config);
await  writeResults(results, config.outputPath, config.username);