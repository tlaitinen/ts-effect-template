# Effect TypeScript Template

This repository is a strict starting point for Effect applications designed to be
maintained by people and coding agents. It favors small modules, explicit boundaries,
immutable data, typed effects, and executable engineering policy.

## Quick start

Use Node.js `22.16.0`, install the pinned lockfile, and run the canonical gate:

```sh
nvm use
npm ci
npm run check
```

The example module under `src/modules/example/` is intentionally small. Replace it with
the first domain module, update the architecture registries, and keep the composition
root in `src/app/`.

## Repository shape

```text
src/
  app/                  composition roots and runtime wiring
  modules/<name>/       feature ownership
    domain/             pure domain definitions
  adapters/             external implementations
  shared/               optional dependency-free kernel
test/                   contract and boundary tests
docs/                   repository guidance
```

Each module exposes named leaf files rather than an `index.ts` barrel. The public leaf
allowlist and approved cross-module edges live in `dependency-cruiser.config.cjs`.

## Quality policy

`npm run check` runs formatting, documentation, Effect diagnostics, strict TypeScript,
zero-warning ESLint, dependency architecture, dead-code analysis, and 100% test
coverage. GitHub Actions runs the same command for pushes and pull requests.

Read [AGENTS.md](AGENTS.md) and [docs/quality-gates.md](docs/quality-gates.md) before
changing repository policy or adding a module.
