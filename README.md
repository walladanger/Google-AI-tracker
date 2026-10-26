# Gemini Credit & Quota Tracker

Desktop taskbar and Chrome extension monitor for tracking Gemini, Anthropic
Claude, and OpenAI ChatGPT usage credits, consumer rolling windows, and rate
limits.

![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=flat&logo=typescript&logoColor=white)

<!-- SCREENSHOT PLACEHOLDER: hero image of the main dashboard showing credit usage -->
_Screenshot coming soon._

## Features

* **Multi-Provider Tracking:** Monitor usage credits and rate limits for Gemini,
Anthropic Claude, and OpenAI ChatGPT.
* **PWA & Desktop Support:** Install as a Progressive Web App (PWA) with taskbar
widget support.
* **Chrome Extension Export:** Export the application as a standalone Chrome
extension to monitor limits across tabs.
* **Inference Testing:** Test API endpoints directly within the application using
an integrated Inference Tester Modal.
* **Customizable Themes:** Switch between various themes and UI appearances with
persistent storage.
* **Local Storage & Security:** Quota and space data is stored locally in the
browser (`localStorage`), while API keys remain securely on the server side.
* **Offline Indicator:** Seamlessly detect and indicate offline states while
maintaining application stability.

## Architecture

```mermaid
flowchart TD
    A[Client App - src/App.tsx] -->|Uses| B[Local State Hook - src/hooks/useQuotaStore.ts]
    A -->|Renders| C[UI Components - src/components/]
    C -->|Interacts| B
    B -->|API Calls| D[Express Backend - server.ts]
    D -->|External APIs| E[Gemini / Anthropic / OpenAI]
```

The React frontend (`src/App.tsx`) provides the primary user interface and
coordinates various modals and widgets. Application state, including quotas and
configuration, is managed by a plain React hook (`useState`/`useEffect`) in
`src/hooks/useQuotaStore.ts`, persisting data to `localStorage`. The frontend
communicates with the Node.js Express server (`server.ts`), which serves the Vite
app in development via `tsx`, runs on fixed port `3000`, and securely proxies
requests to external AI providers.

The backend exposes several API endpoints: `/api/health`, `/api/presets`,
`/api/keys-status`, provider statuses at `/api/{anthropic,openai}/status`,
inference tests at `/api/{anthropic,openai,gemini}/run-inference`, and utilities
`/api/download-zip` and `/api/download-audit-report`.

## Quick start

**Prerequisites:** Bun or Node.js.

Set up configuration and install dependencies:

```bash
cp .env.example .env
bun install
```

Run the development server (`tsx server.ts` → open `http://localhost:3000`):

```bash
bun run dev
```

Build for production:

```bash
bun run build
```

Start the production server:

```bash
bun run start
```

Run the type checker/linter (`tsc --noEmit`):

```bash
bun run lint
```

_Note: No test script currently exists._

## Configuration

| Environment Variable | Purpose | Default |
| --- | --- | --- |
| `GEMINI_API_KEY` | Required for Gemini AI API calls. | (None — copy `.env.example` to `.env`) |
| `ANTHROPIC_API_KEY` | Optional developer key for Anthropic API access. | (None — copy `.env.example` to `.env`) |
| `ANTHROPIC_WORKSPACE_ID` | Optional Workspace ID. | (None — copy `.env.example` to `.env`) |
| `OPENAI_API_KEY` | Optional developer key for OpenAI API access. | (None — copy `.env.example` to `.env`) |
| `DISABLE_HMR` | Optionally disables Hot Module Replacement during development. | (None) |

_Note: Port configuration is fixed at `3000` via `server.ts`._

## Screenshots

<!-- SCREENSHOT PLACEHOLDER: screenshots of settings modal and extension preview -->
_Screenshot coming soon._

## Roadmap

* See issues.

## License & credits

No license file yet (all rights reserved).

Originally generated with Google AI Studio.
