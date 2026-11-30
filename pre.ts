import { Pre as PortablePre } from "./preprocessor.js";
import type { IncFn, Line } from "./preprocessor.js";
import { JavaScriptOperations } from "./host-outcome.js";
export { PreErr } from "./preprocessor.js";
export type { Line, Inc, IncFn } from "./preprocessor.js";

/** Hosted entry point supplying JavaScript operations to one portable preprocessor. */
export class Pre {
  private readonly portable: PortablePre;
  readonly defs: PortablePre["defs"];
  readonly mac: PortablePre["mac"];

  constructor(inc: IncFn | null = null, defs: Record<string, bigint | number | string> = {}) {
    this.portable = new PortablePre(new JavaScriptOperations(), inc, defs);
    this.defs = this.portable.defs;
    this.mac = this.portable.mac;
  }

  run(src: string, file = "<stdin>"): Line[] {
    return this.portable.run(src, file);
  }
}
