import type { Tweet, AnalysisResult, AnalysisVerdict, AppConfig } from "./types.js";

//Constants

const GEMINI_URL =
   "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";
const BATCH_SIZE = 5;
const BATCH_DELAY_MS = 1000;

// Main Analyser 

export async function analyseTweets(
  tweets: Tweet[],
  config: AppConfig
): Promise<AnalysisResult[]> {
  const results: AnalysisResult[] = [];
  const batches = chunkArray(tweets, BATCH_SIZE);

  console.log(`Analysing ${tweets.length} tweets in ${batches.length} batches...`);

  for (let i = 0; i < batches.length; i++) {
    console.log(`  Batch ${i + 1}/${batches.length}`);
    const batch = batches[i];

    const batchResults = await Promise.all(
      batch.map((tweet) => analyseSingleTweet(tweet, config))
    );

    results.push(...batchResults);

    if (i < batches.length - 1) {
      await sleep(BATCH_DELAY_MS);
    }
  }

  return results;
}

//Single Tweet Analysis

async function analyseSingleTweet(
  tweet: Tweet,
  config: AppConfig
): Promise<AnalysisResult> {
  try {
    const prompt = buildPrompt(tweet, config);
    const raw = await callGemini(prompt, config.geminiApiKey);
    const verdict = parseGeminiResponse(raw);
    return { tweet, verdict: verdict.flag ? "flagged" : "clean", reason: verdict.reason };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error(`  Failed to analyse tweet ${tweet.id}: ${message}`);
    return { tweet, verdict: "error", reason: message };
  }
}

//Prompt Builder 

function buildPrompt(tweet: Tweet, config: AppConfig): string {
  const { criteria } = config;

  return `
You are a content moderation assistant. Analyse the following tweet and determine if it should be flagged for deletion based on the given criteria.

TWEET:
"${tweet.text}"

CRITERIA:
- Forbidden words (flag if any appear): ${criteria.forbidden_words.join(", ")}
- Professional check: ${criteria.professional_check ? "Flag if unprofessional" : "Not required"}
- Desired tone: ${criteria.tone}
- Exclude politics: ${criteria.exclude_politics ? "Flag political content" : "Not required"}

Respond with ONLY valid JSON in this exact format, no other text:
{
  "flag": true or false,
  "reason": "one sentence explanation"
}
`.trim();
}

//  Gemini API Call 

async function callGemini(prompt: string, apiKey: string): Promise<string> {
  const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0 },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Gemini API error ${response.status}: ${errorBody}`);
  }

  const data = await response.json() as GeminiResponse;
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new Error("Gemini returned an empty response");
  }

  return text;
}

// Response Parser 

function parseGeminiResponse(raw: string): { flag: boolean; reason: string } {
  const cleaned = raw.replace(/```json|```/g, "").trim();

  try {
    const parsed = JSON.parse(cleaned) as { flag: boolean; reason: string };
    if (typeof parsed.flag !== "boolean" || typeof parsed.reason !== "string") {
      throw new Error("Unexpected response shape");
    }
    return parsed;
  } catch {
    throw new Error(`Could not parse Gemini response as JSON: ${raw}`);
  }
}

// Utilities

function chunkArray<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

//Gemini Response Type 

interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{ text: string }>;
    };
  }>;
}


