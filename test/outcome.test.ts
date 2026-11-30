import assert from "node:assert/strict";
import { test } from "node:test";
import { Asm, AsmErr } from "../asm.js";
import { Pre, PreErr } from "../pre.js";
import { JavaScriptOperations } from "../host-outcome.js";
import { recover } from "../outcome.js";
import { fallbackValue, indexOr, mapOr, recordOr, findOr, popOr, lastOr, codePointOr, shiftOr } from "../checked.js";

test("host outcomes preserve errors and invoke failure handlers once", () => {
  const host = new JavaScriptOperations(), original = new Error("denied");
  let handled = 0;
  assert.throws(() => recover(host, () => { throw original; }, error => {
    handled++;
    assert.equal(error, original);
    throw error;
  }), <Reason>(error: Reason) => error === original);
  assert.equal(handled, 1);
  for (const value of ["stopped", 42, false, null]) {
    const result = host.attempt(() => { throw value; });
    assert.equal(result.ok, false);
    if (!result.ok) assert.equal(result.error.message, String(value));
  }
});

test("kernel host mode preserves foreign causes and error identity", () => {
  const host = new JavaScriptOperations("kernel");
  const original = new Error("denied");
  const failure = host.attempt(() => { throw original; });
  assert.equal(failure.ok, false);
  if (!failure.ok) assert.equal(failure.error, original);
  for (const value of ["stopped", 42, false, null]) {
    const result = host.attempt(() => { throw value; });
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.error.message, typeof value === "string" ? value : "non-Error host failure");
      // Error.cause deliberately retains the raw foreign value at the host boundary.
      //@cg-expect-error
      assert.equal(result.error.cause, value);
    }
  }
});

test("assembler failures retain source locations and only unresolved definitions defer", () => {
  assert.throws(() => new Pre().run(".equ bad, 1 / 0", "bad.tas"),
    <Reason>(error: Reason) => error instanceof PreErr && error.message === "bad.tas:1: division by zero");
  assert.equal(new Pre().run(".equ next, forward + 4", "forward.tas").length, 1);
  assert.throws(() => new Asm().run(".text\nnot_an_instruction", "bad.tas"),
    <Reason>(error: Reason) => error instanceof AsmErr && error.loc.line === 2 && error.loc.file === "bad.tas");
  const original = new AsmErr({ file: "original.tas", line: 7, text: "" }, "original");
  assert.throws(() => new Asm(() => { throw original; }).run('.include "missing"', "caller.tas"),
    /caller.tas:1: original.tas:7: original/);
});

test("lookup defaults remain lazy and preserve present falsy values", () => {
  let calls = 0;
  const fallback = (): string => { calls++; return "missing"; };
  assert.equal(fallbackValue(0, fallback), 0);
  assert.equal(fallbackValue(false, fallback), false);
  assert.equal(fallbackValue("", fallback), "");
  assert.equal(calls, 0);
  assert.equal(fallbackValue(null, fallback), "missing");
  assert.equal(calls, 1);
});

test("checked collection boundaries preserve present values and call lazy defaults once", () => {
  let calls = 0;
  const fallback = (): string => { calls++; return "missing"; };
  assert.equal(indexOr([0], 0, fallback), 0);
  assert.equal(mapOr(new Map([["k", false]]), "k", fallback), false);
  assert.equal(recordOr({ k: "" }, "k", fallback), "");
  assert.equal(findOr([0, 1], value => value === 0, fallback), 0);
  assert.equal(lastOr([""], fallback), "");
  assert.equal(codePointOr("\u0000", 0, fallback), 0);
  const values = [0, 1];
  assert.equal(popOr(values, fallback), 1);
  assert.equal(shiftOr(values, fallback), 0);
  assert.equal(calls, 0);
  assert.equal(indexOr([], 0, fallback), "missing");
  assert.equal(mapOr(new Map<string, number>(), "missing", fallback), "missing");
  assert.equal(recordOr({ k: 1 }, "missing", fallback), "missing");
  assert.equal(findOr([0], value => value === 1, fallback), "missing");
  assert.equal(lastOr([], fallback), "missing");
  assert.equal(codePointOr("", 0, fallback), "missing");
  assert.equal(popOr(values, fallback), "missing");
  assert.equal(shiftOr(values, fallback), "missing");
  assert.equal(calls, 8);
});
