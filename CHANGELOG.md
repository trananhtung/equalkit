# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-06-21

### Added

- `equal(a, b)` — deep structural equality for primitives (`NaN === NaN`,
  `+0 === -0`), plain & class objects (own enumerable keys incl. symbols),
  arrays, `Date`, `RegExp`, `Map`, `Set`, `ArrayBuffer`, typed arrays, and
  `DataView`. Cycle-safe (no stack overflow).
- `clone(value)` — deep clone preserving prototypes, with the same type coverage.
  Rewires circular references to the copy, keeps shared references shared, and
  carries functions/symbols by reference instead of throwing.
- ESM + CJS builds, types, and CI across Node 18 / 20 / 22.
