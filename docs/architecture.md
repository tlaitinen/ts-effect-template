# Architecture

The template uses a functional core, explicit Effect capabilities, and a small
composition root.

## Layers

```text
src/app       -> modules' public leaves and runtime Layers
src/modules   -> feature behavior, public contracts, and domain code
src/shared    -> dependency-free kernel (optional)
adapters      -> external implementations, owned by the application or feature
```

The dependency direction is enforced by
[dependency-cruiser.config.cjs](../dependency-cruiser.config.cjs):

- modules cannot import the composition root;
- domain code can depend only on its own domain and the shared kernel;
- cross-module imports are denied unless explicitly registered;
- approved cross-module imports may name only public leaf files;
- production files must be reachable, resolvable, acyclic, and directly declared in
  `package.json`;
- `src/` cannot depend on `test/` or development-only packages.

## Module shape

Use cohesive named files instead of aggregate barrels:

```text
src/modules/<name>/
  domain/                   pure schemas, types, and decisions
  <name>-service.ts         public capability or application-facing contract
  <name>-adapter.ts         optional external implementation
```

The module’s public leaves and cross-module dependencies must be registered in the two
maps in `dependency-cruiser.config.cjs`. Add a test entry for every public contract.
Keep internal helpers private to the module and do not register them as public merely to
bypass encapsulation.

## Boundaries

External values enter as `unknown`, are decoded by Effect Schema, and are converted to
typed Effect failures. I/O belongs behind an injected capability and Layer. The
composition root supplies concrete implementations and runs the resulting program.

## Adding a shared kernel

Create `src/shared/` only for genuinely reusable, dependency-free primitives. The shared
kernel must not import feature modules. If a value belongs to one feature, keep it in
that module even if another feature may eventually need a similar concept.
