# TRADEOFFS.md

## Architecture

**Pattern: Pipeline (linear data flow)**
Parser → Analyser → Writer. Each stage has one job and passes its output to the next.
Chosen over a class-based or event-driven approach because the problem is inherently
sequential — you can't analyse what you haven't parsed, and you can't write what you
haven't analysed. The simplest architecture that fits the problem is the right one.

## Language & Runtime

**TypeScript over JavaScript**
Static types catch entire categories of bugs at compile time rather than runtime.
For a tool that processes user data and calls an external API, correctness matters
more than the minor overhead of a compile step.

**Node.js v24 with ES Modules**
Native `fetch`, top-level `await`, and `"type": "module"` give us modern JS without
polyfills. No need for CommonJS compatibility shims.

## Concurrency Strategy

**Batched parallel execution**
Tweets within a batch run in parallel via `Promise.all()`. Batches are processed
sequentially with a 1-second delay between them.

Trade-off: sequential batch processing is slower than full parallelism, but
full parallelism would exhaust the Gemini free-tier rate limit immediately.
Batch size (5) and delay (1000ms) are conservative and configurable via constants.

## Error Handling

**Log and continue per tweet, fail fast for config/archive**
If a single tweet analysis fails (network blip, malformed response), we log the
error and mark it as "error" verdict rather than crashing the whole run.
If the config or archive is invalid, we throw immediately — there is no meaningful
work to do without valid inputs.

Trade-off: a user with 500 tweets won't lose all results because 3 tweets errored.
The cost is that errors can be missed if logs aren't reviewed.

## CSV over JSON output

The output is a list of URLs — tabular data with two columns. CSV opens directly
in Excel and Google Sheets without any parsing. JSON would add structure with no
benefit for this use case.

## Testing

**Unit tests only, no integration tests**
Integration tests would require real Gemini API calls — slow, costly, and
non-deterministic. Pure functions (parser, writer logic) are tested directly.
The analyser's external dependency would be mocked in a fuller test suite.

## What I would do differently at scale

- Replace the JSON config file with a proper CLI argument parser (e.g. `commander`)
- Add retry logic with exponential backoff for 429 rate limit responses
- Stream the archive file instead of loading it entirely into memory
- Store results in SQLite instead of CSV for larger archives