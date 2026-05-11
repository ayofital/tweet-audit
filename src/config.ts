import { readFile } from "fs/promises";
import type { AppConfig, AlignmentCriteria } from "./types.js";

//Config Loader 

export async function loadConfig(configPath: string): Promise<AppConfig> {
  const raw = await readFile(configPath, "utf-8");
  const parsed: unknown = JSON.parse(raw);

  validateConfig(parsed);

  const geminiApiKey = process.env.GEMINI_API_KEY;
  if (!geminiApiKey) {
    throw new Error(
      "Missing GEMINI_API_KEY environment variable. " +
      "Set it in your shell before running: export GEMINI_API_KEY=your_key_here"
    );
  }

  return {
    geminiApiKey,
    username: parsed.username,
    archivePath: parsed.archivePath,
    outputPath: parsed.outputPath,
    criteria: parsed.criteria,
  };
}

//Validation 

function validateConfig(value: unknown): asserts value is ParsedConfig {
  if (typeof value !== "object" || value === null) {
    throw new Error("Config must be a JSON object");
  }

  const obj = value as Record<string, unknown>;

  assertString(obj.username, "username");
  assertString(obj.archivePath, "archivePath");
  assertString(obj.outputPath, "outputPath");
  assertCriteria(obj.criteria);
}

function assertString(value: unknown, fieldName: string): asserts value is string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`Config field "${fieldName}" must be a non-empty string`);
  }
}

function assertCriteria(value: unknown): asserts value is AlignmentCriteria {
  if (typeof value !== "object" || value === null) {
    throw new Error(`Config field "criteria" must be an object`);
  }

  const obj = value as Record<string, unknown>;

  if (!Array.isArray(obj.forbidden_words)) {
    throw new Error(`Config field "criteria.forbidden_words" must be an array`);
  }

  if (typeof obj.professional_check !== "boolean") {
    throw new Error(`Config field "criteria.professional_check" must be a boolean`);
  }

  assertString(obj.tone, "criteria.tone");

  if (typeof obj.exclude_politics !== "boolean") {
    throw new Error(`Config field "criteria.exclude_politics" must be a boolean`);
  }
}

// Internal type for the raw parsed JSON 

interface ParsedConfig {
  username: string;
  archivePath: string;
  outputPath: string;
  criteria: AlignmentCriteria;
}