import type { Operations, Outcome } from "./outcome.js";

/** JavaScript embedding boundary. Error instances retain their identity. */
export class JavaScriptOperations implements Operations {
  constructor(private readonly foreignMessage: "stringify" | "kernel" = "stringify") {}
  attempt<T>(operation: () => T): Outcome<T> {
    try { return { ok: true, value: operation() }; }
    catch (reason) {
      if (reason instanceof Error) return { ok: false, error: reason };
      // The JS host may throw an arbitrary value. Preserve its original cause while returning only Error.
      //@cg-expect-error
      const error = new Error(this.foreignMessage === "kernel" && typeof reason !== "string" ? "non-Error host failure" : String(reason), { cause: reason });
      return { ok: false, error };
    }
  }
}
