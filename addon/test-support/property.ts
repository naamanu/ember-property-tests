import * as fc from 'fast-check';
import type { Arbitrary } from 'fast-check';

// Global QUnit declaration for test environments
declare const QUnit: {
  test: (name: string, callback: (assert: Assert) => void | Promise<void>) => void;
  skip: (name: string, callback: () => void) => void;
  only: (name: string, callback: () => void | Promise<void>) => void;
};

// QUnit Assert interface - subset of what we use
interface Assert {
  ok(state: unknown, message?: string): void;
  strictEqual<T>(actual: T, expected: T, message?: string): void;
  deepEqual<T>(actual: T, expected: T, message?: string): void;
  pushResult(result: {
    result: boolean;
    actual: unknown;
    expected: unknown;
    message: string;
  }): void;
}

export interface PropertyTestOptions {
  /**
   * Number of test cases to generate and run
   * @default 100
   */
  numRuns?: number;

  /**
   * Seed for the random number generator (for reproducibility)
   */
  seed?: number;

  /**
   * Maximum number of shrinking iterations
   * @default 1000
   */
  maxShrinks?: number;

  /**
   * Timeout in milliseconds for each test run
   */
  timeout?: number;

  /**
   * Verbose mode for debugging
   * @default false
   */
  verbose?: boolean;
}

/**
 * Run a property-based test with QUnit integration.
 *
 * @param name - The name of the test
 * @param arbitraries - An object mapping parameter names to fast-check Arbitraries
 * @param property - The property function to test
 * @param options - Optional configuration for the property test
 *
 * @example
 * ```ts
 * import { property, gen } from 'ember-property-test';
 * import { module, test } from 'qunit';
 *
 * module('Property Tests', function() {
 *   property(
 *     'string concatenation is associative',
 *     {
 *       a: gen.string(),
 *       b: gen.string(),
 *       c: gen.string()
 *     },
 *     ({ a, b, c }) => {
 *       assert.strictEqual(
 *         (a + b) + c,
 *         a + (b + c)
 *       );
 *     }
 *   );
 * });
 * ```
 */
export function property<T extends Record<string, unknown>>(
  name: string,
  arbitraries: { [K in keyof T]: Arbitrary<T[K]> },
  propertyFn: (values: T, assert: Assert) => void | Promise<void>,
  options: PropertyTestOptions = {},
): void {
  const {
    numRuns = 100,
    seed,
    maxShrinks = 1000,
    timeout,
    verbose = false,
  } = options;

  QUnit.test(name, async function (assert: Assert) {
    const keys = Object.keys(arbitraries) as Array<keyof T>;
    const arbitraryArray = keys.map(
      (key) => arbitraries[key],
    ) as Arbitrary<unknown>[];

    // Create a fast-check property from the arbitraries
    // Use asyncProperty to support async property functions
    const fcProperty = fc.asyncProperty(
      ...(arbitraryArray as [Arbitrary<unknown>, ...Arbitrary<unknown>[]]),
      async (...args: unknown[]) => {
        const values = keys.reduce((acc, key, index) => {
          acc[key] = args[index] as T[keyof T];
          return acc;
        }, {} as T);

        await propertyFn(values, assert);
      },
    );

    try {
      // Run the property test
      await fc.assert(fcProperty, {
        numRuns,
        seed,
        endOnFailure: true,
        ...(maxShrinks !== undefined && { maxShrinkRounds: maxShrinks }),
        ...(timeout !== undefined && { timeout }),
        verbose,
      });

      assert.ok(true, `Property held for ${numRuns} test cases`);
    } catch (error) {
      if (error && typeof error === 'object' && 'counterexample' in error) {
        const fcError = error as {
          counterexample: unknown[];
          seed: number;
          path: string;
          numRuns: number;
        };

        const counterexampleValues = keys.reduce((acc, key, index) => {
          acc[key] = fcError.counterexample[index] as T[keyof T];
          return acc;
        }, {} as T);

        assert.pushResult({
          result: false,
          actual: counterexampleValues,
          expected: 'property to hold',
          message:
            `Property failed after ${fcError.numRuns} test(s)\n` +
            `Counterexample: ${JSON.stringify(counterexampleValues, null, 2)}\n` +
            `Seed: ${fcError.seed}\n` +
            `Path: ${fcError.path}\n\n` +
            `To reproduce, run with: property(..., { seed: ${fcError.seed} })`,
        });
      } else {
        throw error;
      }
    }
  });
}

/**
 * Skip a property test (like QUnit.skip)
 */
export function skip<T extends Record<string, unknown>>(
  name: string,
  _arbitraries: { [K in keyof T]: Arbitrary<T[K]> },
  _propertyFn: (values: T, assert: Assert) => void | Promise<void>,
  _options?: PropertyTestOptions,
): void {
  QUnit.skip(name, function () {
    // No-op
  });
}

/**
 * Only run this property test (like QUnit.only)
 */
export function only<T extends Record<string, unknown>>(
  name: string,
  arbitraries: { [K in keyof T]: Arbitrary<T[K]> },
  propertyFn: (values: T, assert: Assert) => void | Promise<void>,
  options?: PropertyTestOptions,
): void {
  // eslint-disable-next-line @typescript-eslint/require-await
  QUnit.only(name, async function () {
    return property(name, arbitraries, propertyFn, options);
  });
}

property.skip = skip;
property.only = only;
