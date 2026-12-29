# Cross-Model Adversarial Review Checklist

Run through every applicable category during Stage 4 review. Mark unchecked categories under `UNKNOWN` rather than assuming they pass.

## 1. Scope & Hygiene
- [ ] All modified files are inside the authorized `<project>` write scope.
- [ ] No accidental edits to `.triad/` governance files, lockfiles, or unrelated modules.
- [ ] No hardcoded local paths, secrets, tokens, or debug print leftovers.
- [ ] Live `git status --short` matches the expected change set.

## 2. Live Reproducibility
- [ ] Canonical test command executed directly by the Reviewer (not copied from the implementer).
- [ ] Failing/edge test cases actually test the intended failure mode (no tautological assertions).
- [ ] Determinism checked where applicable (seeds, floating-point tolerances, ordering).

## 3. Boundary & Numerical / Systems Robustness
- [ ] Zero, negative, empty, single-element, and maximal inputs checked (`dx <= 0`, `n == 0`, empty arrays).
- [ ] Non-finite values (`NaN`, `Infinity`, `null`, `undefined`) handled or rejected explicitly.
- [ ] Stability/invariant conditions hold strictly (e.g., inequality sign `<` vs `<=`, off-by-one indices, conservation laws).
- [ ] Error handling fails loudly with clear diagnostics rather than silently coercing invalid state.

## 4. State, Concurrency & Rollback Safety
- [ ] No race conditions, partial writes, or clobbered shared files.
- [ ] Public API / schema / CLI backwards-compatibility impact explicitly evaluated.
- [ ] Change can be cleanly reverted with `git revert` without corrupting external state.

## 5. Severity Classification for Findings
- **P0 (Blocker)**: Incorrect result, data loss, silent corruption, security/privacy leak, or failing tests.
- **P1 (Major)**: Unhandled realistic boundary condition, brittle assumption, or missing test for core invariant.
- **P2 (Minor)**: Naming, clarity, or non-blocking maintainability suggestion.

*Rule*: Any open `P0` or `P1` finding requires verdict `CHANGES_REQUESTED`.
