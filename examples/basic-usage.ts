/**
 * Example usage of ember-property-test
 *
 * This file demonstrates how to use property-based testing in your Ember application.
 * Copy these examples into your tests/ directory to get started.
 */

import { module } from 'qunit';
import { property, gen } from 'ember-property-test/test-support';

module('Example | Property-Based Testing', function () {
  // ============================================================================
  // Basic Examples
  // ============================================================================

  property(
    'string concatenation is associative',
    {
      a: gen.string(),
      b: gen.string(),
      c: gen.string(),
    },
    ({ a, b, c }, assert) => {
      assert.strictEqual((a + b) + c, a + (b + c));
    },
  );

  property(
    'reversing an array twice gives the original',
    {
      arr: gen.array(gen.integer()),
    },
    ({ arr }, assert) => {
      const original = [...arr];
      arr.reverse().reverse();
      assert.deepEqual(arr, original);
    },
  );

  // ============================================================================
  // Using Configuration Options
  // ============================================================================

  property(
    'addition is commutative',
    { a: gen.integer(), b: gen.integer() },
    ({ a, b }, assert) => {
      assert.strictEqual(a + b, b + a);
    },
    {
      numRuns: 200, // Run 200 test cases instead of default 100
      verbose: false, // Set to true for debugging
    },
  );

  // ============================================================================
  // Complex Data Structures
  // ============================================================================

  property(
    'user objects have valid properties',
    {
      user: gen.record({
        id: gen.positiveInteger(),
        name: gen.nonEmptyString(),
        email: gen.email(),
        age: gen.integer({ min: 18, max: 120 }),
        isActive: gen.boolean(),
        roles: gen.array(gen.elementOf(['admin', 'user', 'moderator'])),
      }),
    },
    ({ user }, assert) => {
      assert.ok(user.id > 0, 'ID should be positive');
      assert.ok(user.name.length > 0, 'Name should not be empty');
      assert.ok(user.email.includes('@'), 'Email should contain @');
      assert.ok(
        user.age >= 18 && user.age <= 120,
        'Age should be between 18 and 120',
      );
      assert.ok(
        ['admin', 'user', 'moderator'].every((role) =>
          user.roles.includes(role),
        ) || user.roles.length === 0,
        'Roles should be valid',
      );
    },
  );

  // ============================================================================
  // Ember-Specific Examples
  // ============================================================================

  property(
    'component names are valid',
    {
      name: gen.componentName(),
    },
    ({ name }, assert) => {
      assert.ok(name.includes('-'), 'Component names must contain a dash');
      assert.ok(/^[a-z]/.test(name), 'Component names must start with lowercase');
    },
  );

  property(
    'HTML-safe strings do not contain scripts',
    {
      content: gen.htmlSafeString(),
    },
    ({ content }, assert) => {
      assert.notOk(
        content.includes('<script'),
        'Should not contain script tags',
      );
      assert.notOk(
        content.includes('javascript:'),
        'Should not contain javascript: protocol',
      );
    },
  );

  // ============================================================================
  // Testing Edge Cases
  // ============================================================================

  property(
    'array operations handle empty arrays',
    {
      arr: gen.array(gen.integer()),
    },
    ({ arr }, assert) => {
      const length = arr.length;
      const filtered = arr.filter((x) => x > 0);

      assert.ok(
        filtered.length <= length,
        'Filtered array should not be longer than original',
      );

      if (arr.length === 0) {
        assert.strictEqual(filtered.length, 0, 'Empty array stays empty');
      }
    },
  );

  // ============================================================================
  // Conditional Properties
  // ============================================================================

  property(
    'division by non-zero numbers',
    {
      a: gen.integer(),
      b: gen.integer().filter((n) => n !== 0), // Filter out zero
    },
    ({ a, b }, assert) => {
      const result = a / b;
      assert.ok(!isNaN(result), 'Division should not produce NaN');
      assert.strictEqual(result * b, a, 'Division and multiplication are inverse operations');
    },
  );

  // ============================================================================
  // Testing with Nullable/Optional Values
  // ============================================================================

  property(
    'nullable values are handled correctly',
    {
      value: gen.nullable(gen.string()),
    },
    ({ value }, assert) => {
      const result = value ?? 'default';

      if (value === null) {
        assert.strictEqual(result, 'default', 'Null should use default');
      } else {
        assert.strictEqual(result, value, 'Non-null should use actual value');
      }
    },
  );

  // ============================================================================
  // Skip and Only Examples
  // ============================================================================

  property.skip(
    'this test is skipped',
    { n: gen.integer() },
    ({ n }, assert) => {
      // This won't run
      assert.ok(false);
    },
  );

  // Uncomment to focus on a single test:
  // property.only(
  //   'only this test will run',
  //   { n: gen.integer() },
  //   ({ n }, assert) => {
  //     assert.ok(true);
  //   },
  // );
});
