/**
 * Generator functions for property-based testing.
 * Re-exports fast-check arbitraries with convenient aliases and Ember-specific helpers.
 */
import * as fc from 'fast-check';
import type { Arbitrary } from 'fast-check';

// ============================================================================
// Primitive Generators
// ============================================================================

/**
 * Generate boolean values
 */
export const boolean = fc.boolean;

/**
 * Generate integers
 */
export const integer = fc.integer;

/**
 * Generate floating point numbers
 */
export const float = fc.float;

/**
 * Generate doubles
 */
export const double = fc.double;

/**
 * Generate strings
 */
export const string = fc.string;

/**
 * Generate ASCII strings
 */
export const asciiString = (): Arbitrary<string> =>
  fc
    .string({ minLength: 0, maxLength: 20 })
    // eslint-disable-next-line no-control-regex
    .filter((s) => /^[\x00-\x7F]*$/.test(s));

/**
 * Generate alphanumeric strings (useful for IDs)
 */
export const alphanumeric = (): Arbitrary<string> =>
  fc.stringMatching(/^[a-zA-Z0-9]+$/);

/**
 * Generate UUIDs (v4 format)
 */
export const uuid = fc.uuid;

/**
 * Generate dates
 */
export const date = fc.date;

// ============================================================================
// Composite Generators
// ============================================================================

/**
 * Generate arrays
 */
export const array = fc.array;

/**
 * Generate objects
 */
export const object = fc.object;

/**
 * Generate records with specific shape
 */
export const record = fc.record;

/**
 * Generate tuples
 */
export const tuple = fc.tuple;

/**
 * Generate one of several values
 */
export const oneof = fc.oneof;

/**
 * Generate constant value
 */
export const constant = fc.constant;

/**
 * Generate optional values (value or undefined)
 */
export const option = fc.option;

/**
 * Generate nullable values (value or null)
 */
export const nullable = <T>(arb: Arbitrary<T>): Arbitrary<T | null> =>
  fc.oneof(arb, fc.constant(null));

// ============================================================================
// Ember-Specific Generators
// ============================================================================

/**
 * Generate valid Ember component names (kebab-case with at least one dash)
 */
export const componentName = (): Arbitrary<string> =>
  fc
    .tuple(
      fc.stringMatching(/^[a-z][a-z0-9]*$/),
      fc.stringMatching(/^[a-z][a-z0-9]*$/),
    )
    .map(([first, second]) => `${first}-${second}`);

/**
 * Generate valid Ember model attribute names (camelCase)
 */
export const attributeName = (): Arbitrary<string> =>
  fc.stringMatching(/^[a-z][a-zA-Z0-9]*$/);

/**
 * Generate valid Ember route names
 */
export const routeName = (): Arbitrary<string> =>
  fc
    .array(fc.stringMatching(/^[a-z][a-z0-9-]*$/), {
      minLength: 1,
      maxLength: 3,
    })
    .map((parts) => parts.join('.'));

/**
 * Generate simple model-like objects
 */
export const model = <T extends Record<string, Arbitrary<unknown>>>(
  attributes: T,
): Arbitrary<{ [K in keyof T]: T[K] extends Arbitrary<infer U> ? U : never }> =>
  fc.record(attributes) as Arbitrary<{
    [K in keyof T]: T[K] extends Arbitrary<infer U> ? U : never;
  }>;

/**
 * Generate HTML-safe strings (no script tags or dangerous content)
 */
export const htmlSafeString = (): Arbitrary<string> =>
  fc
    .string()
    .filter(
      (str) =>
        !str.includes('<script') &&
        !str.includes('javascript:') &&
        !str.includes('onerror='),
    );

/**
 * Generate email addresses
 */
export const email = fc.emailAddress;

/**
 * Generate valid Ember service names
 */
export const serviceName = (): Arbitrary<string> =>
  fc.stringMatching(/^[a-z][a-z0-9-]*$/);

/**
 * Generate positive integers (useful for IDs)
 */
export const positiveInteger = (): Arbitrary<number> => fc.integer({ min: 1 });

/**
 * Generate non-empty strings
 */
export const nonEmptyString = (): Arbitrary<string> =>
  fc.string({ minLength: 1 });

/**
 * Generate non-empty arrays
 */
export const nonEmptyArray = <T>(arb: Arbitrary<T>): Arbitrary<T[]> =>
  fc.array(arb, { minLength: 1 });

// ============================================================================
// Combinator Helpers
// ============================================================================

/**
 * Generate a subset of an array
 */
export const subset = <T>(items: T[]): Arbitrary<T[]> => fc.subarray(items);

/**
 * Generate one value from an array
 */
export const elementOf = <T>(items: T[]): Arbitrary<T> =>
  fc.constantFrom(...items);

/**
 * Generate a frequency-weighted choice
 * @param weights - Array of [weight, arbitrary] tuples
 */
export function frequency<T>(
  ...weights: Array<{ weight: number; arbitrary: Arbitrary<T> }>
): Arbitrary<T> {
  // Use oneof with repeated values based on weights
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const expanded: Arbitrary<T>[] = weights.flatMap(({ weight, arbitrary }) =>
    Array(Math.round(weight * 10)).fill(arbitrary),
  );
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return fc.oneof(...(expanded as [Arbitrary<T>, ...Arbitrary<T>[]]));
}

/**
 * Map over a generator
 */
export const map = <T, U>(
  arb: Arbitrary<T>,
  mapper: (value: T) => U,
): Arbitrary<U> => arb.map(mapper);

/**
 * Filter a generator
 */
export const filter = <T>(
  arb: Arbitrary<T>,
  predicate: (value: T) => boolean,
): Arbitrary<T> => arb.filter(predicate);

/**
 * Chain generators (flatMap)
 */
export const chain = <T, U>(
  arb: Arbitrary<T>,
  binder: (value: T) => Arbitrary<U>,
): Arbitrary<U> => arb.chain(binder);
