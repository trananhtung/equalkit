type TypedArrayConstructor = new (
  buffer: ArrayBufferLike,
  byteOffset?: number,
  length?: number,
) => ArrayBufferView;

function deepClone<T>(value: T, seen: WeakMap<object, unknown>): T {
  // Primitives, functions, null/undefined — returned as-is (functions can't
  // be structurally cloned; we hand back the same reference).
  if (value === null || typeof value !== "object") return value;

  const existing = seen.get(value as object);
  if (existing !== undefined) return existing as T;

  if (value instanceof Date) return new Date(value.getTime()) as T;
  if (value instanceof RegExp) return new RegExp(value.source, value.flags) as T;

  if (Array.isArray(value)) {
    const out: unknown[] = new Array(value.length);
    seen.set(value, out);
    for (let i = 0; i < value.length; i++) out[i] = deepClone(value[i], seen);
    return out as T;
  }

  if (value instanceof Map) {
    const out = new Map();
    seen.set(value, out);
    for (const [k, v] of value) out.set(deepClone(k, seen), deepClone(v, seen));
    return out as T;
  }

  if (value instanceof Set) {
    const out = new Set();
    seen.set(value, out);
    for (const v of value) out.add(deepClone(v, seen));
    return out as T;
  }

  if (value instanceof ArrayBuffer) return value.slice(0) as T;

  if (value instanceof DataView) {
    return new DataView(value.buffer.slice(0), value.byteOffset, value.byteLength) as T;
  }

  if (ArrayBuffer.isView(value)) {
    const view = value as ArrayBufferView;
    const Ctor = view.constructor as TypedArrayConstructor;
    return new Ctor(view.buffer.slice(0), view.byteOffset, (view as { length?: number }).length) as T;
  }

  // Plain / class object — preserve the prototype, copy own enumerable keys.
  const out = Object.create(Object.getPrototypeOf(value)) as Record<PropertyKey, unknown>;
  seen.set(value, out);
  for (const key of Reflect.ownKeys(value as object)) {
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (desc === undefined || desc.enumerable !== true) continue;
    if ("value" in desc) {
      out[key as PropertyKey] = deepClone(desc.value, seen);
    } else {
      // Getter/setter — copy the accessor as-is.
      Object.defineProperty(out, key, desc);
    }
  }
  return out as T;
}

/**
 * Deep clone a value. Unlike the built-in `structuredClone`, this **never
 * throws** on functions or symbols (they are carried over by reference) and
 * preserves an object's prototype.
 *
 * Handles plain/class objects, arrays, `Date`, `RegExp`, `Map`, `Set`,
 * `ArrayBuffer`, typed arrays / `DataView`, and **circular references**.
 *
 * ```ts
 * const a = { list: [1, 2], when: new Date() };
 * const b = clone(a);
 * b.list.push(3);            // a.list is unchanged
 * ```
 */
export function clone<T>(value: T): T {
  return deepClone(value, new WeakMap());
}
