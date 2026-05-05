import { parseArchive } from "./parser.js";

const tweets = await parseArchive("data/tweets.js");
console.log(`Parsed ${tweets.length} tweets:`);
tweets.forEach(t => {
    console.log(` [${t.id}] ${t.text.slice(0, 50)}...`);
    console.log(` Likes: ${t.likeCount} | Retweets: ${t.retweetCount}`);
    console.log(` Date: ${t.createdAt.toDateString()}`);
    console.log();
});