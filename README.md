# ember-property-test

Property-based testing for Ember.js applications using [fast-check](https://fast-check.dev/) and QUnit integration.

## What is Property-Based Testing?

Property-based testing is a testing approach where you define **properties** that should always hold true for your code, and the testing framework generates hundreds of random test cases to verify those properties. Instead of writing individual example-based tests, you describe the general rules your code should follow.

### Example

Instead of writing:

```js
test("addition is commutative", (assert) => {
  assert.strictEqual(2 + 3, 3 + 2);
  assert.strictEqual(5 + 7, 7 + 5);
  assert.strictEqual(-1 + 10, 10 + -1);
});
```

You write:

```js
property(
  "addition is commutative",
  { a: gen.integer(), b: gen.integer() },
  ({ a, b }, assert) => {
    assert.strictEqual(a + b, b + a);
  },
);
```

The framework will automatically generate 100 different random pairs of integers to test your property!

## Compatibility

- Ember.js v4.0 or above
- Ember CLI v4.0 or above
- Node.js v20 or above
- TypeScript support included

## Installation

```bash
ember install ember-property-test
```

Or with npm/pnpm/yarn:

```bash
npm install --save-dev ember-property-test
pnpm add -D ember-property-test
yarn add -D ember-property-test
```

## Usage

### Basic Example

```typescript
import { module } from "qunit";
import { property, gen } from "ember-property-test/test-support";

module("Property Tests", function () {
  property(
    "string concatenation is associative",
    {
      a: gen.string(),
      b: gen.string(),
      c: gen.string(),
    },
    ({ a, b, c }, assert) => {
      assert.strictEqual(a + b + c, a + (b + c));
    },
  );

  property(
    "array reverse is involutive",
    { arr: gen.array(gen.integer()) },
    ({ arr }, assert) => {
      const original = [...arr];
      const reversed = arr.reverse();
      const doubleReversed = reversed.reverse();
      assert.deepEqual(doubleReversed, original);
    },
  );
});
```

### Available Generators

#### Primitives

- `gen.boolean()` - Generate booleans
- `gen.integer()` - Generate integers
- `gen.float()` - Generate floating point numbers
- `gen.double()` - Generate double precision numbers
- `gen.string()` - Generate strings
- `gen.uuid()` - Generate UUIDs
- `gen.date()` - Generate dates

#### Collections

- `gen.array(itemGenerator)` - Generate arrays
- `gen.record({ key: generator, ... })` - Generate objects with specific shape
- `gen.tuple(gen1, gen2, ...)` - Generate tuples
- `gen.object()` - Generate arbitrary objects

#### Combinators

- `gen.oneof(gen1, gen2, ...)` - Pick one of several generators
- `gen.constant(value)` - Always generate the same value
- `gen.option(generator)` - Generate value or undefined
- `gen.nullable(generator)` - Generate value or null

#### Ember-Specific

- `gen.componentName()` - Generate valid Ember component names (kebab-case)
- `gen.attributeName()` - Generate valid attribute names (camelCase)
- `gen.routeName()` - Generate valid route names
- `gen.serviceName()` - Generate valid service names
- `gen.htmlSafeString()` - Generate HTML-safe strings (no scripts)
- `gen.email()` - Generate email addresses

#### Utilities

- `gen.positiveInteger()` - Generate positive integers
- `gen.nonEmptyString()` - Generate non-empty strings
- `gen.nonEmptyArray(generator)` - Generate non-empty arrays
- `gen.elementOf([items])` - Pick one element from an array
- `gen.subset([items])` - Generate a subset of an array
- `gen.alphanumeric()` - Generate alphanumeric strings

### Configuration Options

You can configure the number of test runs, seeds for reproducibility, and more:

```typescript
property(
  "my property",
  { value: gen.integer() },
  ({ value }, assert) => {
    // test logic
  },
  {
    numRuns: 200, // Default: 100
    seed: 42, // For reproducibility
    maxShrinks: 1000, // Default: 1000
    timeout: 5000, // Timeout in ms
    verbose: true, // Show detailed output
  },
);
```

### Reproducing Failures

When a property test fails, it will show you:

- The counterexample that broke your property
- The seed value for reproducibility
- The shrinking path taken

Example failure output:

```
Property failed after 47 test(s)
Counterexample: { "a": -5, "b": 0 }
Seed: 1234567890
Path: 23:0:1

To reproduce, run with: property(..., { seed: 1234567890 })
```

### Skipping and Focusing Tests

Just like QUnit's `test.skip` and `test.only`:

```typescript
// Skip a property test
property.skip("not ready yet", { n: gen.integer() }, ({ n }, assert) => {
  // won't run
});

// Focus on a single property test
property.only("debug this", { n: gen.integer() }, ({ n }, assert) => {
  // only this will run
});
```

### Complex Generators Example

```typescript
// Generate user-like objects
const userGenerator = gen.record({
  id: gen.positiveInteger(),
  name: gen.nonEmptyString(),
  email: gen.email(),
  age: gen.integer({ min: 18, max: 120 }),
  isActive: gen.boolean(),
  roles: gen.array(gen.elementOf(["admin", "user", "moderator"])),
});

property("user validation", { user: userGenerator }, ({ user }, assert) => {
  assert.ok(user.id > 0);
  assert.ok(user.name.length > 0);
  assert.ok(user.email.includes("@"));
  assert.ok(user.age >= 18 && user.age <= 120);
});
```

### Using with Ember Components

```typescript
import { module, test } from "qunit";
import { setupRenderingTest } from "ember-qunit";
import { render } from "@ember/test-helpers";
import { property, gen } from "ember-property-test/test-support";
import { hbs } from "ember-cli-htmlbars";

module("Integration | Component | my-component", function (hooks) {
  setupRenderingTest(hooks);

  property(
    "renders different text values correctly",
    { text: gen.htmlSafeString() },
    async ({ text }, assert) => {
      this.set("text", text);
      await render(hbs`<MyComponent @text={{this.text}} />`);
      assert.dom("[data-test-output]").hasText(text);
    },
  );
});
```

### Advanced: Direct fast-check Usage

For advanced use cases, you can access fast-check directly:

```typescript
import { fc } from "ember-property-test/test-support";

// Use any fast-check API
const customGenerator = fc.integer().map((n) => n * 2);
```

## Benefits of Property-Based Testing

1. **More Coverage**: Generates hundreds of test cases automatically
2. **Edge Cases**: Finds edge cases you didn't think of
3. **Shrinking**: When a test fails, fast-check automatically finds the minimal failing case
4. **Regression Testing**: Failed cases can be replayed with seeds
5. **Better Specs**: Forces you to think about what properties your code should have

## Resources

- [fast-check Documentation](https://fast-check.dev/)
- [Property-Based Testing Introduction](https://hypothesis.works/articles/what-is-property-based-testing/)
- [API Documentation](./docs/API.md)

## Contributing

See the [Contributing](CONTRIBUTING.md) guide for details.

## License

This project is licensed under the [MIT License](LICENSE.md).

## Credits

Built with [fast-check](https://github.com/dubzzz/fast-check) by Nicolas Dubien.
