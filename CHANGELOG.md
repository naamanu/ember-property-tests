# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-02-04

### Added

- Initial release of ember-property-test
- Core property-based testing functionality with fast-check integration
- QUnit integration via `property()` function
- Comprehensive set of generators:
  - Primitive types (boolean, integer, float, string, date, uuid)
  - Collections (array, record, tuple, object)
  - Combinators (oneof, constant, option, nullable)
  - Ember-specific generators (componentName, routeName, serviceName, etc.)
  - Utility generators (positiveInteger, nonEmptyString, htmlSafeString)
- Configuration options for test runs (numRuns, seed, maxShrinks, timeout, verbose)
- Support for `property.skip()` and `property.only()` like QUnit's test.skip/test.only
- Automatic test case generation and shrinking on failure
- Reproducible test failures with seed values
- TypeScript support with full type definitions
- Comprehensive documentation and examples

### Features

- Generate hundreds of test cases automatically from property definitions
- Find edge cases through randomized testing
- Minimal failing case identification through shrinking
- Easy reproduction of failures using seed values
- Seamless QUnit integration for Ember applications

[0.1.0]: https://github.com/yourusername/ember-property-test/releases/tag/v0.1.0
