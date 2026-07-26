# Agent Guidance

This repository is a reusable Effect TypeScript template. The executable quality gates
are part of the product: preserve them while extending the example into a real
application.

## Before editing

- Read [the architecture guide](docs/architecture.md),
  [the engineering principles](docs/engineering-principles.md), and
  [the change workflow](docs/change-workflow.md) relevant to the task.
- Inspect the owning module, its public leaf registration, and its tests before making a
  change.
- Search the repository for existing contracts and usages before introducing a new
  abstraction or dependency.
- Keep changes focused. A policy change needs a documented reason and a failing-class
  example that the new rule catches.

## Source conventions

- Use Effect for effects, services, resources, concurrency, retries, and typed failure
  channels. Keep the composition root in `src/app/`.
- Decode `unknown` at every external boundary with an owning Effect Schema. Keep
  validation and normalization close to the boundary.
- Prefer immutable values, pure functions, discriminated unions, and exhaustive pattern
  handling. Do not introduce enums, direct inheritance, ambient time, ambient
  randomness, or hidden global state.
- Keep module domain code independent of adapters, composition roots, and other feature
  modules. Import another module only through a registered public leaf.
- Do not add `index.ts` barrels under `src/`. Explicit names make ownership and
  dependency review possible.
- Pin direct dependencies exactly. Production code must not import development-only or
  undeclared transitive dependencies.

## Tests and validation

- Add tests for normal behavior, invalid boundary input, and relevant failure paths.
- Keep tests deterministic. Inject time, randomness, environment, and external
  capabilities.
- Run focused tests while iterating, then run `npm run check` before handoff.
- Do not weaken a rule or lower coverage to accommodate an implementation. Isolate
  third-party or generated constraints at a narrow adapter boundary.
- ESLint suppressions are exceptional: they must be narrow, described, paired, and
  unused-disable-free.

The canonical policy is summarized in [docs/quality-gates.md](docs/quality-gates.md).
