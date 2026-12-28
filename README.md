# Chess Frontend v1

A TypeScript and React frontend client for the Rust chess API at [BillyJaf/Chess-Backend-Lambda](https://github.com/BillyJaf/Chess-Backend-Lambda).

> [!NOTE]
> This is the original minimal React client for `Chess-Backend-Lambda`. See [BillyJaf/Chess-Frontend-v2](https://github.com/BillyJaf/Chess-Frontend-v2) for the full-featured, AI-assisted UI/UX redesign built over the exact same `src/api/` client contract and backend endpoints.

All chess rules, legal move generation, FEN validation, and engine move computation live in the Rust backend. This repository is strictly a thin UI client over its HTTP JSON API. The app was previously hosted on AWS Amplify (no longer live) and runs locally against the backend via Vite's dev proxy or against a deployed Lambda URL via `VITE_API_BASE_URL`.

## Features

- Click-to-move board with White/Black orientation and legal-move square highlighting
- Selectable bot difficulty (`Beginner`, `Intermediate`, `Advanced`) with an active thinking indicator
- Custom starting positions via FEN with backend validation and error feedback
- Pawn promotion selection, checkmate and draw handling (stalemate, insufficient material, 50-move rule), captured piece tracking, and SAN move history (with `+`/`#` suffixes) plus one-click FEN copy

## Repository Layout

```text
├── docs/screenshots/         # UI screenshots referenced below
├── public/assets/            # Piece sprites (white-pieces/, black-pieces/)
└── src/
    ├── api/
    │   ├── client.ts         # Typed HTTP JSON client + ApiError handling
    │   ├── converters.ts     # Wire DTO -> UI state mappers
    │   ├── types.ts          # Backend API request/response types
    │   └── *.test.ts         # Vitest API client & converter contract tests
    └── ui/
        ├── components/       # Board, modals (New Game, Promotion, Game Over), panels
        ├── context/          # Game settings & active board/bot lifecycle contexts
        ├── themes/           # Material UI theme
        ├── types/            # Frontend domain types
        └── utils/            # FEN/board orientation helpers, bot request wrapper & tests
```

## Backend API Contract

The client (`src/api/client.ts`) expects a running [BillyJaf/Chess-Backend-Lambda](https://github.com/BillyJaf/Chess-Backend-Lambda) instance exposing:

| Endpoint             | Request Body                                                              | Purpose                                                                       |
| -------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `GET /health_check`  | —                                                                         | Backend liveness check (exported in `src/api/client.ts`; unused in the v1 UI) |
| `POST /validate_fen` | `{ "fen": "<fen>" }`                                                      | Validates custom starting FEN strings                                         |
| `POST /legal_moves`  | `{ "fen": "<fen>" }`                                                      | Returns `game_over` status and legal moves from the position                  |
| `POST /best_move`    | `{ "fen": "<fen>", "model": "beginner" \| "intermediate" \| "advanced" }` | Computes the bot's reply move and resulting legal moves                       |

`game_over` is `"White" | "Black" | "Stalemate" | "InsufficientMaterial" | "FiftyMoveRule" | null`. Non-2xx `{ "error": "<message>" }` responses and network failures are surfaced in the UI, and in-flight requests are cancelled via `AbortController` when starting a new game or closing modals.

## Local Development

### Prerequisites

- Node.js `>= 20` and `npm`
- [Chess-Backend-Lambda](https://github.com/BillyJaf/Chess-Backend-Lambda) running locally on `http://localhost:9000` (see the backend README for `cargo lambda watch --release` instructions)

### Setup & Run

```bash
npm ci
npm run dev
```

Open `http://localhost:5173`. When `VITE_API_BASE_URL` is unset in development, requests go to `/api/*` and Vite proxies them to `http://localhost:9000/*` (avoiding browser CORS issues with `cargo lambda watch`).

To point at a different local port or a deployed backend URL, copy `.env.example` to `.env.local` and set:

- `VITE_API_PROXY_TARGET` — target URL for Vite's `/api` dev proxy (default: `http://localhost:9000`)
- `VITE_API_BASE_URL` — direct API base URL (required for production builds; bypasses the dev proxy)

### Scripts

| Command                | Description                                    |
| ---------------------- | ---------------------------------------------- |
| `npm run dev`          | Start Vite dev server with `/api` proxy        |
| `npm test`             | Run Vitest unit and API contract tests         |
| `npm run lint`         | Run ESLint across the repository               |
| `npm run format`       | Format repository files with Prettier          |
| `npm run format:check` | Check Prettier formatting                      |
| `npm run build`        | Type-check (`tsc -b`) and build for production |
| `npm run preview`      | Preview the production build locally           |

## Tech Stack

React 19, TypeScript 5.8 (strict), Vite 6, Material UI 7, Vitest, ESLint 9, Prettier.

## Screenshots

### Gameplay

<img width="1280" height="720" alt="Gameplay position" src="docs/screenshots/gameplay.png" />

### Default Position

<img width="1280" height="720" alt="Default starting position" src="docs/screenshots/default.png" />

### New Game Modal

<img width="1280" height="720" alt="New game modal" src="docs/screenshots/new-game-modal.png" />

### Pawn Promotion Modal

<img width="1280" height="720" alt="Pawn promotion modal" src="docs/screenshots/promotion-modal.png" />

### Game Over Modal

<img width="1280" height="720" alt="Game over modal" src="docs/screenshots/game-over-modal.png" />
