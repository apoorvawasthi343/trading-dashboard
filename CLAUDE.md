# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

This is a **new, unscaffolded project**. Only the top-level folder structure exists so far —
`backend/`, `frontend/`, and `docs/` are currently empty. There is no build system, no
dependencies, and no code yet. Treat the sections below as the intended design; update this
file with real commands and architecture details as the code is actually written.

## Intended layout

```
claude-trading-dashboard/
├── backend/    # API server + market-data ingestion, trading/business logic
├── frontend/   # Dashboard UI (charts, watchlists, positions)
└── docs/       # Architecture notes, API contracts, decisions
```

## Working agreements

- **Confirm the stack before scaffolding.** No framework/runtime has been chosen yet. Ask which
  backend (e.g. Python/FastAPI, Node/Express) and frontend (e.g. React, Vue, plain JS) to use
  before generating boilerplate, rather than assuming.
- **Keep the boundary clean.** The frontend should talk to the backend only through a documented
  HTTP/WebSocket API — never reach into market-data providers directly from the UI. Document each
  endpoint in `docs/` as it is added.
- **Secrets stay out of the repo.** Market-data and broker API keys belong in environment
  variables / a git-ignored `.env`, never committed. Add a `.env.example` when config is introduced.
- **Update this file** with the real build, test, lint, and run commands (including how to run a
  single test) once the tooling exists — that is the primary thing future sessions will need.
