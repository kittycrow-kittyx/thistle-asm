import { Asm as PortableAsm } from "./assembler.js";
import type { AsmOpt, AsmOut } from "./assembler.js";
import type { IncFn } from "./preprocessor.js";
import { JavaScriptOperations } from "./host-outcome.js";

export { AsmErr } from "./assembler.js";
export type { AsmOpt, AsmOut } from "./assembler.js";

/** Hosted entry point supplying JavaScript operations to one portable assembler. */
export class Asm {
  private readonly portable: PortableAsm;
  readonly warn: string[];

  constructor(inc: IncFn | null = null, opt: AsmOpt = { debug: false, defs: {}, arch: "thistle64" }) {
    this.portable = new PortableAsm(new JavaScriptOperations(), inc, opt);
    this.warn = this.portable.warn;
  }

  run(src: string, file = "<stdin>"): AsmOut {
    return this.portable.run(src, file);
  }
}
