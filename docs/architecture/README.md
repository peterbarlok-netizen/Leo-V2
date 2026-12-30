# LEO v2 architecture

## Decisions
- React + TypeScript + Vite.
- Modular architecture with explicit module boundaries.
- Framework-independent trading core.
- Local-first persistence, designed for a future optional backend.
- Full test strategy: unit, integration and end-to-end.
- Multiple independent virtual portfolios; one coin and one active strategy version per portfolio.
- Separate repository and GitHub Pages deployment from LEO v1.

## Dependency rules
1. UI features may depend on public core contracts and services.
2. Core must not depend on React, DOM APIs, Binance, IndexedDB or charting libraries.
3. Infrastructure adapters implement core-owned interfaces.
4. Features must not import another feature's private implementation.
5. Shared contains generic UI primitives and utilities, not business rules.
6. No circular dependencies.
7. Backtest and virtual portfolios use the same strategy and signal evaluation logic.

## Layers
- app: composition, routing and providers.
- features: user-facing screens.
- core: domain types, indicators, strategy, conditions, signals, backtest and portfolio rules.
- infrastructure: exchange adapters, persistence, future API/sync and chart adapter.
- shared: generic reusable UI and utilities.

## Deployment
Repository: peterbarlok-netizen/Leo-V2. Vite base path: /Leo-V2/. GitHub Actions deploys dist/ to GitHub Pages. LEO v1 is not modified.

## Current scope
This initial commit is a runnable application shell and architectural skeleton. Trading logic, data persistence, strategy schema and actual backtests are intentionally not implemented yet.
