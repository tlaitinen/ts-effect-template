# Quality Gates

The repository gates are executable engineering policy. A change is green only when the
aggregate command succeeds from the project root.

## Canonical gate

```sh
nvm use
npm ci
npm run check
```

The command runs these stages in order:

1. `format:check` verifies stable Prettier formatting.
2. `docs:check` lints guidance and verifies local Markdown links.
3. `effect:check` runs Effect-aware diagnostics.
4. `typecheck` runs strict TypeScript validation.
5. `lint` runs ESLint with zero warnings allowed.
6. `deps:check` enforces dependency direction and package declarations.
7. `deadcode:check` rejects unused files, exports, dependencies, and stale Knip hints.
8. `test:coverage` runs tests with 100% configured coverage thresholds.

The gate must not require network access after `npm ci` has installed the pinned
lockfile.

## Policy ownership

The quality contract is defined by:

- [package.json](../package.json)
- [eslint.config.mjs](../eslint.config.mjs)
- [tsconfig.json](../tsconfig.json)
- [dependency-cruiser.config.cjs](../dependency-cruiser.config.cjs)
- [knip.json](../knip.json)
- [vitest.config.mjs](../vitest.config.mjs)
- [prettier.config.mjs](../prettier.config.mjs)
- [.markdownlint-cli2.jsonc](../.markdownlint-cli2.jsonc)

Changing one of these files is a policy change. Explain the reason and the class of
defect the change is meant to catch.

## Adding a module

1. Create `src/modules/<name>/` with named files and no `index.ts` barrel.
2. Register its public leaves and approved outbound module edges in
   `dependency-cruiser.config.cjs`.
3. Register public leaves as Knip entries when their exports are contracts.
4. Import other modules only by registered leaf files.
5. Add tests for public behavior and trust boundaries.
