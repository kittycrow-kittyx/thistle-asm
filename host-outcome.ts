import type { Operations, Outcome } from "./outcome.js";

/** JavaScript embedding boundary. Error instances retain their identity. */
export class JavaScriptOperations implements Operations {
  attempt<T>(operation: () => T): Outcome<T> {
    try { return { ok: true, value: operation() }; }
    catch (reason) {
      const error = reason instanceof Error ? reason : new Error(String(reason));
      return { ok: false, error };
    }
  }
}
