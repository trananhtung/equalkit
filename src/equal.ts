const hasOwn = Object.prototype.hasOwnProperty;

function sameValueZero(a: unknown, b: unknown): boolean {
  // `===` already treats +0 and -0 as equal; the second clause covers NaN.
  return a === b || (a !== a && b !== b);
}

function bytesEqual(a: ArrayBufferView, b: ArrayBufferView): boolean {
  if (a.byteLength !== b.byteLength) return false;
  const ua = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
  const ub = new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
  for (let i = 0; i < ua.length; i++) if (ua[i] !== ub[i]) return false;
  return true;
}

function deepEqual(a: unknown, b: unknown, seen: WeakMap<object, object>): boolean {
  if (sameValueZero(a, b)) return true;
  if (
    a === null ||
    b === null ||
    typeof a !== "object" ||
    typeof b !== "object"
  ) {
    return false;
  }

  const ao = a as Record<PropertyKey, unknown>;
  const bo = b as Record<PropertyKey, unknown>;
  if (ao.constructor !== bo.constructor) return false;

  // Cycle guard: if we've paired these two before, treat as equal.
  const prev = seen.get(a as object);
  if (prev !== undefined) return prev === (b as object);
  seen.set(a as object, b as object);

  if (Array.isArray(a)) {
    const arr = a as unknown[];
    const brr = b as unknown[];
    if (arr.length !== brr.length) return false;
    for (let i = 0; i < arr.length; i++) {
      if (!deepEqual(arr[i], brr[i], seen)) return false;
    }
    return true;
  }

  if (a instanceof Date) return a.getTime() === (b as Date).getTime();
  if (a instanceof RegExp) {
    return a.source === (b as RegExp).source && a.flags === (b as RegExp).flags;
  }

  if (a instanceof Map) {
    const bm = b as Map<unknown, unknown>;
    if (a.size !== bm.size) return false;
    for (const [key, value] of a) {
      if (!bm.has(key) || !deepEqual(value, bm.get(key), seen)) return false;
    }
    return true;
  }

  if (a instanceof Set) {
    const bs = b as Set<unknown>;
    if (a.size !== bs.size) return false;
    for (const value of a) if (!bs.has(value)) return false;
    return true;
  }

  if (a instanceof ArrayBuffer) {
    return bytesEqual(new Uint8Array(a), new Uint8Array(b as ArrayBuffer));
  }
  if (ArrayBuffer.isView(a)) {
    return bytesEqual(a as ArrayBufferView, b as ArrayBufferView);
  }

  const aKeys = Reflect.ownKeys(a as object).filter((k) => isEnumerable(a as object, k));
  const bKeys = Reflect.ownKeys(b as object).filter((k) => isEnumerable(b as object, k));
  if (aKeys.length !== bKeys.length) return false;
  for (const key of aKeys) {
    if (!hasOwn.call(b, key)) return false;
    if (!deepEqual(ao[key as PropertyKey], bo[key as PropertyKey], seen)) return false;
  }
  return true;
}

function isEnumerable(obj: object, key: PropertyKey): boolean {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  return desc !== undefined && desc.enumerable === true;
}

/**
 * Deep structural equality. Returns `true` when `a` and `b` have the same shape
 * and values.
 *
 * Handles primitives (with `NaN` equal to `NaN`, and `+0` equal to `-0`),
 * plain objects (own enumerable keys, including symbols), arrays, `Date`,
 * `RegExp`, `Map`, `Set`, `ArrayBuffer`, and typed arrays / `DataView` —
 * and tolerates **circular references** without overflowing.
 *
 * ```ts
 * equal({ a: [1, 2], d: new Date(0) }, { a: [1, 2], d: new Date(0) }); // true
 * equal(new Map([["x", 1]]), new Map([["x", 1]]));                     // true
 * ```
 */
export function equal(a: unknown, b: unknown): boolean {
  return deepEqual(a, b, new WeakMap());
}
