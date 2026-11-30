# Assembler

Assembly starts in `asm.ts`. Source is preprocessed, parsed and
matched against the selected instruction table. Expressions may
refer to constants and symbols; unresolved values become relocation
records in the object file.

The assembler reports source locations with syntax and expression
errors. It does not silently choose a different machine when an
instruction is unavailable. Select the intended machine before
assembling the source.

Library users import the assembler from `./assembler` or from the
main package entry point.

## Embedding operations

`asm.ts` retains the synchronous JavaScript `Asm` constructor. `assembler.ts` exposes the same implementation with an explicit first `Operations` argument. `pre.ts` and `preprocessor.ts` provide the equivalent hosted and portable preprocessor entry points.

`Operations.attempt` returns `Outcome<T>`, either a value or an `Error`. `JavaScriptOperations` is the JavaScript embedding provider and retains existing Error identities. The portable implementation consumes this result and applies source locations outside the provider call. Failure handlers execute once. Native hosts must implement this capability; the JavaScript provider itself is not freestanding native code.

`UnresolvedExpression` identifies definitions that need label resolution. Syntax errors, division by zero and unsafe absolute integers are reported immediately.

`fallbackValue` evaluates its input once and its fallback only for a missing value. Zero, false and empty strings are preserved.

Regression command: `bun test test/outcome.test.ts`.
