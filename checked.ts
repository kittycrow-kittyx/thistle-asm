/** Check an indexed value or a lookup whose presence is required by the caller. */
export const requireValue = <T>(value: T, source: string): NonNullable<T> => {
  if (value == null) throw new Error(`missing assembler value: ${source}`);
  return value;
};

/** Evaluate the fallback only for a missing value, reading the supplied value once. */
export function fallbackValue<T, F>(value: T, fallback: () => F): NonNullable<T> | F {
  return value == null ? fallback() : value;
}

/** Read one array-like slot and normalise absence without evaluating the fallback early. */
export function indexOr<T, F>(values: ArrayLike<T>, index: number, fallback: () => F): NonNullable<T> | F {
  // JavaScript indexing can return undefined; fallbackValue immediately checks it and never exposes it to callers.
  //@cg-expect-error
  return fallbackValue(values[index], fallback);
}

/** Read one map entry, retaining constant-time lookup and lazy fallback semantics. */
export function mapOr<K, V, F>(values: ReadonlyMap<K, V>, key: K, fallback: () => F): NonNullable<V> | F {
  // Map.get is the JavaScript presence boundary; fallbackValue immediately normalises its raw result.
  //@cg-expect-error
  return fallbackValue(values.get(key), fallback);
}

/** Read one dictionary entry, retaining normal JavaScript property lookup semantics. */
export function recordOr<T, F>(values: Readonly<Record<string, T>>, key: string, fallback: () => F): NonNullable<T> | F {
  // A missing property is normalised by fallbackValue before leaving this checked accessor.
  //@cg-expect-error
  return fallbackValue(values[key], fallback);
}

/** Find one matching element without exposing the missing-result sentinel. */
export function findOr<T, F>(values: readonly T[], predicate: (value: T, index: number, array: readonly T[]) => boolean, fallback: () => F): NonNullable<T> | F {
  // Array.find returns undefined for a miss; fallbackValue immediately checks the result.
  //@cg-expect-error
  return fallbackValue(values.find(predicate), fallback);
}

/** Remove and return the last element, or invoke the fallback when absent. */
export function popOr<T, F>(values: T[], fallback: () => F): NonNullable<T> | F {
  // Array.pop is evaluated once and its undefined result is consumed by the checked fallback.
  //@cg-expect-error
  return fallbackValue(values.pop(), fallback);
}

/** Read the last element or character without exposing an absent result. */
export function lastOr<T, F>(values: ArrayLike<T>, fallback: () => F): NonNullable<T> | F {
  if (values.length === 0) return fallback();
  return indexOr(values, values.length - 1, fallback);
}

/** Read a Unicode code point, preserving the fallback for out-of-range offsets. */
export function codePointOr<F>(value: string, index: number, fallback: () => F): number | F {
  // The built-in returns undefined outside the string; the checked fallback consumes that sentinel.
  //@cg-expect-error
  return fallbackValue(value.codePointAt(index), fallback);
}

/** Remove and return the first element, or invoke the fallback when absent. */
export function shiftOr<T, F>(values: T[], fallback: () => F): NonNullable<T> | F {
  // Array.shift may return undefined on an empty queue; it is checked before crossing this contract.
  //@cg-expect-error
  return fallbackValue(values.shift(), fallback);
}
