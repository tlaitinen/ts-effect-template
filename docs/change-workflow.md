# Change Workflow

## 1. Establish scope

Read the relevant guidance and inspect the current module and dependency graph. State
the behavior or contract being changed before editing.

## 2. Implement at the owning boundary

Keep schemas, domain decisions, capabilities, adapters, and composition wiring in their
owning layers. Add a new dependency only when the existing Effect and platform
capabilities cannot satisfy the contract.

## 3. Test the contract

Add deterministic tests for successful behavior and failure or rejection paths. Keep
fixtures typed and construct them through the same decoding boundary as production.

## 4. Run the gates

Run focused checks while iterating, then run:

```sh
npm run check
```

The canonical command must pass without modifying tracked files. Investigate a failed
gate at its owning configuration rather than adding a broad exception.

## 5. Review the diff

Search for stale imports, unregistered modules, accidental policy changes, broad
suppression comments, new ambient effects, and generated artifacts. The final handoff
should name any validation gap honestly.
