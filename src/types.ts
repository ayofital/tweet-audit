// Raw Archive Types
export interface RawTweet {
    tweet: {
        id_str: string;
        full_text: string;
        created_at: string;
        favorite_count: string;
        retweet_count: string;
    };
}

// Internal Types
export interface Tweet {
    id: string;
    text: string;
    createdAt: Date;
    likeCount: number;
    retweetCount: number;
}

// Config Types
export interface AlignmentCriteria {
    forbidden_words: string[];
    professional_check: boolean;
    tone: string;
    exclude_politics: boolean;
}

export interface AppConfig {
    geminiApiKey: string;
    username: string;
    archivePath: string;
    outputPath: string;
    criteria: AlignmentCriteria;
}

// Analysis Types
export type AnalysisVerdict = "flagged" | "clean" | "error";

export interface AnalysisResult {
    tweet: Tweet;
    verdict: AnalysisVerdict;
    reason: string;
}

// Output Types
export interface CsvRow {
    tweet_url: string;
    deleted: boolean;
}