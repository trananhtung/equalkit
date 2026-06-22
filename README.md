# equalkit

[![All Contributors](https://img.shields.io/badge/all_contributors-1-orange.svg?style=flat-square)](#contributors-)

> Tiny, type-safe **deep equal** and **deep clone** — handles `Map`, `Set`, `Date`, `RegExp`, typed arrays, and **circular references**. **Zero dependencies**.

[![CI](https://github.com/trananhtung/equalkit/actions/workflows/ci.yml/badge.svg)](https://github.com/trananhtung/equalkit/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/equalkit.svg)](https://www.npmjs.com/package/equalkit)
[![bundle size](https://img.shields.io/bundlephobia/minzip/equalkit)](https://bundlephobia.com/package/equalkit)
[![types](https://img.shields.io/npm/types/equalkit.svg)](https://www.npmjs.com/package/equalkit)
[![license](https://img.shields.io/npm/l/equalkit.svg)](./LICENSE)

Two jobs you keep needing and keep pulling lodash (or a half-right gist) for:
**is this deeply equal to that**, and **give me an independent copy**. `equalkit`
does both correctly — including the modern data types and the cyclic structures
that trip up `fast-deep-equal` (stack overflow) and `structuredClone` (throws on
functions) — in one **zero-dependency** package.

```ts
import { equal, clone } from "equalkit";

equal({ a: [1, 2], when: new Date(0) }, { a: [1, 2], when: new Date(0) }); // true

const draft = clone(state); // deep, independent copy — mutate freely
```

## Why equalkit?

- **`equal` and `clone` in one tiny module.** Consistent type coverage across both.
- **Real-world types.** Plain & class objects (prototype preserved on clone),
  arrays, `Date`, `RegExp`, `Map`, `Set`, `ArrayBuffer`, typed arrays, `DataView`.
- **Cycle-safe.** Both functions tolerate circular references — `equal` won't
  overflow, `clone` rewires the cycle to the copy and keeps shared references shared.
- **Sensible primitive rules.** `NaN` equals `NaN`; `+0` equals `-0`.
- **`clone` never throws.** Functions and symbols are carried over by reference
  instead of crashing the way `structuredClone` does.
- **Zero dependencies**, ESM + CJS + types, fully typed (`clone<T>(x): T`).

## Install

```bash
npm install equalkit
# or: pnpm add equalkit  /  yarn add equalkit  /  bun add equalkit
```

## `equal(a, b) → boolean`

Deep structural equality.

```ts
import { equal } from "equalkit";

equal({ a: 1, b: 2 }, { b: 2, a: 1 });          // true  (key order ignored)
equal([1, 2], [2, 1]);                          // false (array order matters)
equal(new Map([["x", 1]]), new Map([["x", 1]])); // true
equal(new Uint8Array([1, 2]), new Uint8Array([1, 2])); // true
equal(NaN, NaN);                                // true
```

- Objects compare own **enumerable** keys, including symbols.
- `a` and `b` must share a constructor (`{x:1}` ≠ `new Point(...)`).
- `Map` keys and `Set` members are matched by **identity** (standard semantics);
  `Map` *values* are compared deeply.

## `clone(value) → typeof value`

Deep, independent copy.

```ts
import { clone } from "equalkit";

const a = { list: [1, 2], meta: new Map([["v", 1]]) };
const b = clone(a);
b.list.push(3);          // a.list stays [1, 2]
b.meta.set("v", 99);     // a.meta unchanged
```

- Preserves the prototype of class instances (the copy is still `instanceof`).
- Copies typed arrays / `ArrayBuffer` into fresh buffers.
- Circular references are rewired to the clone; shared references stay shared.
- Functions and symbols are kept by reference (not deep-copied).

## Notes

- `equal` is reference-equal fast-pathed and recurses only into objects.
- Need `Map`/`Set` compared by deep member value rather than identity? That's a
  deliberately different (and ambiguous, O(n²)) operation — out of scope here.

## Contributors ✨

This project follows the [all-contributors](https://github.com/all-contributors/all-contributors) specification. Contributions of any kind are welcome — code, docs, bug reports, ideas, reviews! See the [emoji key](https://allcontributors.org/docs/en/emoji-key) for how each contribution is recognized, and open a PR or issue to get involved.

Thanks goes to these wonderful people:

<!-- ALL-CONTRIBUTORS-LIST:START - Do not remove or modify this section -->
<!-- prettier-ignore-start -->
<!-- markdownlint-disable -->
<table>
  <tbody>
    <tr>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/trananhtung"><img src="https://avatars.githubusercontent.com/u/30992229?v=4?s=100" width="100px;" alt="Tung Tran"/><br /><sub><b>Tung Tran</b></sub></a><br /><a href="https://github.com/trananhtung/equalkit/commits?author=trananhtung" title="Code">💻</a> <a href="#maintenance-trananhtung" title="Maintenance">🚧</a></td>
    </tr>
  </tbody>
</table>

<!-- markdownlint-restore -->
<!-- prettier-ignore-end -->

<!-- ALL-CONTRIBUTORS-LIST:END -->

## License

[MIT](./LICENSE) © Tung Tran
