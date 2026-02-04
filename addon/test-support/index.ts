/**
 * ember-property-test - Property-based testing for Ember.js
 *
 * This addon provides property-based testing capabilities for Ember applications
 * using fast-check and QUnit integration.
 *
 * @example
 * ```ts
 * import { property, gen } from 'ember-property-test';
 * import { module } from 'qunit';
 *
 * module('Property Tests', function() {
 *   property(
 *     'reversing a string twice gives the original',
 *     { str: gen.string() },
 *     ({ str }, assert) => {
 *       const reversed = str.split('').reverse().join('');
 *       const doubleReversed = reversed.split('').reverse().join('');
 *       assert.strictEqual(doubleReversed, str);
 *     }
 *   );
 * });
 * ```
 */

export { property } from './property';
export type { PropertyTestOptions } from './property';

// Export all generators under the 'gen' namespace
import * as generators from './generators';
export { generators as gen };

// Also export generators individually for direct import
export * from './generators';

// Re-export fast-check for advanced usage
export { default as fc } from 'fast-check';
export type { Arbitrary } from 'fast-check';
