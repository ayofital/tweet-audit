import { writeFile, mkdir } from "fs/promises";
import { dirname } from "path";
import type { AnalysisResult, CsvRow } from "./types.js";

// Main Writer
export async function writeResults(
    results: AnalysisResult[],
    outputPath: string,
    username: string
): Promise<void> {
    const flagged = results.filter((r) => r.verdict === "flagged");
    const rows = flagged.map((r) => buildCsvRow(r, username));

    await ensureDirectory(outputPath);
    const csv = buildCsv(rows);
    await writeFile(outputPath, csv, "utf-8");

    console.log(`\nDone. ${flagged.length}/${results.length} tweets flagged.`);
    console.log(`Output written to : ${outputPath}`);
}

// Build a single CSV row from an analsis result
function buildCsvRow(result: AnalysisResult, username: string): CsvRow {
    return {
        tweet_url: `https://x.com/${username}/status/${result.tweet.id}`,
        deleted: false,
    };
}

// Assemble the full CSV string

function buildCsv(rows: CsvRow[]): string {
    const header = "tweet_url,deleted";

    if (rows.length === 0) {
        return header + "\n";
    }

    const lines = rows.map((row) => {
        const url = escapeCsvField(row.tweet_url);
        const deleted = String(row.deleted);
        return `${url},${deleted}`;
    });

    return [header, ...lines].join("\n") + "\n";
}

// CSV escaping

function escapeCsvField(value: string): string {
    const needsQuoting = value.includes(",") || value.includes('"') || value.includes("\n");
    if (!needsQuoting) return value;
    const escaped = value.replace(/"/g, '""');
        return `"${escaped}"`;
}

// Ensure the output directory exists

async function ensureDirectory(filePath: string): Promise<void> {
    const dir = dirname(filePath);
    await mkdir(dir, {recursive: true });
}