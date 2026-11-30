import { Asm as PortableAsm } from "./assembler.js";
import type { AsmOpt } from "./assembler.js";
import type { IncFn } from "./preprocessor.js";
import { JavaScriptOperations } from "./host-outcome.js";

export { AsmErr } from "./assembler.js";
export type { AsmOpt, AsmOut } from "./assembler.js";

/** Hosted constructor preserving the public synchronous assembler API. */
export class Asm extends PortableAsm {
  constructor(inc: IncFn | null = null, opt: AsmOpt = { debug: false, defs: {}, arch: "thistle64" }) {
    super(new JavaScriptOperations(), inc, opt);
  }
}
