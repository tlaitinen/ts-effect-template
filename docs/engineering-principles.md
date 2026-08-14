# Engineering Principles

## Make invalid states difficult to represent

Use Effect Schema for boundary decoding and named branded or refined types for domain
invariants. Keep raw input separate from validated values. Do not use assertions to skip
validation.

## Make effects visible

An Effect value should describe required services and typed failures in its type. Avoid
hidden Promise chains, ambient process state, direct console access, and untracked
resource lifecycles. Use the Effect platform services when a runtime capability is
needed.

## Keep decisions deterministic

Inject clocks, random sources, environment access, and external clients. Pure domain
decisions should be testable without network, filesystem, process, or wall-clock state.

## Prefer explicit ownership

Every module owns its contracts, schemas, implementation, and tests. Public leaf files
are a reviewed API surface. A new dependency or cross-module edge is an architectural
decision, not a convenience import.

## Optimize for agentic maintenance

Small files, stable naming, exhaustive types, deterministic tests, and executable
documentation make changes easier to review and safer to automate. Keep comments for
constraints and decisions rather than narrating obvious code.
