/** A synchronous host call returns either its value or a normalised error. */
export type Outcome<T> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: Error };

/** The embedding runtime owns conversion of foreign thrown values. */
export interface Operations {
  attempt<T>(operation: () => T): Outcome<T>;
}

/** Invoke the failure handler outside the host call, so it is never caught twice. */
export function recover<T>(host: Operations, operation: () => T, failure: (error: Error) => T): T {
  const outcome = host.attempt(operation);
  return outcome.ok ? outcome.value : failure(outcome.error);
}
