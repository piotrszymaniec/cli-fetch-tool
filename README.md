# cli-fetch-tool

A Node.js CLI that fetches data from any REST API and prints it formatted.

## Setup

```bash
npm install
cp .env.example .env
# edit .env — set API_BASE_URL at minimum
```

## Usage

```bash
node src/index.js <path> [--format=pretty|compact|table]

# examples
node src/index.js /users
node src/index.js /posts/1 --format=compact
node src/index.js /todos --format=table
```

## Config (`.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `API_BASE_URL` | yes | — | Base URL, e.g. `https://jsonplaceholder.typicode.com` |
| `API_KEY` | no | — | Sent as `Authorization: Bearer <token>` |
| `REQUEST_TIMEOUT_MS` | no | 5000 | Per-request timeout in ms |
| `MAX_RETRIES` | no | 3 | Retries on network failure (not on HTTP errors) |

## Tests

```bash
npm test
npm run test:coverage
```

Tests cover: happy path, HTTP errors, retry logic, timeouts, all output formats, and error cases.

## Project structure

```
src/
  config.js     — loads .env, throws if required keys are missing
  fetcher.js    — HTTP fetch with retry + timeout, returns Result type
  formatter.js  — formats data as pretty/compact/table, returns Result type
  index.js      — CLI entry point, argument parsing
tests/
  fetcher.test.js
  formatter.test.js
```

## What this project teaches

- **Error handling**: every function returns `{ok, data}` or `{ok, error}` — no raw throws leaking
- **Config management**: required env vars fail loudly at startup, not silently at runtime
- **Testing discipline**: network calls are mocked; tests cover both success and failure paths
- **Result type pattern**: consistent return shape across the whole codebase
