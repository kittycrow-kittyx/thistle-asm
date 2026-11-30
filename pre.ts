import { Pre as PortablePre } from "./preprocessor.js";
import type { IncFn } from "./preprocessor.js";
import { JavaScriptOperations } from "./host-outcome.js";
export { PreErr } from "./preprocessor.js";
export type { Line, Inc, IncFn } from "./preprocessor.js";

/** Hosted constructor preserving the public synchronous preprocessor API. */
export class Pre extends PortablePre {
  constructor(inc: IncFn | null = null, defs: Record<string, bigint | number | string> = {}) {
    super(new JavaScriptOperations(), inc, defs);
  }
}
