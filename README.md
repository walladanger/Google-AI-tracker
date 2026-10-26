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
* **Offline Indicator:** Seamlessly detect and indicate offline states while
maintaining application stability.

## Architecture

```mermaid
flowchart TD
    A[Client App - src/App.tsx] -->|Uses| B[State Management - src/hooks/useQuotaStore.ts]
    A -->|Renders| C[UI Components - src/components/]
    C -->|Interacts| B
    B -->|API Calls| D[Express Backend - server.ts]
    D -->|External APIs| E[Gemini / Anthropic / OpenAI]
```

The React frontend (`src/App.tsx`) provides the primary user interface and
coordinates various modals and widgets. Application state, including quotas and
configuration, is centrally managed by Zustand in `src/hooks/useQuotaStore.ts`.
The frontend communicates with the Node.js Express server (`server.ts`), which
acts as an intermediary to securely proxy requests to external AI provider APIs.

## Quick start

**Prerequisites:** Bun or Node.js.

Install dependencies:

```bash
bun install
```

Run the development server:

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

Run the type checker/linter:

```bash
bun run lint
```

## Configuration

| Environment Variable | Purpose | Default |
| --- | --- | --- |
| `GEMINI_API_KEY` | Required for Gemini AI API calls. | `MY_GEMINI_API_KEY` |
| `APP_URL` | The URL where this applet is hosted. | `MY_APP_URL` |
| `ANTHROPIC_API_KEY` | Optional developer key for Anthropic API access. | (None) |
| `ANTHROPIC_WORKSPACE_ID` | Optional Workspace ID. | (None) |
| `OPENAI_API_KEY` | Optional developer key for OpenAI API access. | (None) |

## Screenshots

<!-- SCREENSHOT PLACEHOLDER: screenshots of settings modal and extension preview -->
_Screenshot coming soon._

## Roadmap

* See issues.

## License & credits

No license specified.

Based on React and Vite.
