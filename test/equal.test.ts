import { describe, it, expect } from "vitest";
import { equal } from "../src/index.js";

describe("equal — primitives", () => {
  it("compares primitives by value", () => {
    expect(equal(1, 1)).toBe(true);
    expect(equal("a", "a")).toBe(true);
    expect(equal(true, true)).toBe(true);
    expect(equal(1, 2)).toBe(false);
    expect(equal(1, "1")).toBe(false);
    expect(equal(null, undefined)).toBe(false);
    expect(equal(null, null)).toBe(true);
  });

  it("treats NaN as equal to NaN and +0 as equal to -0", () => {
    expect(equal(NaN, NaN)).toBe(true);
    expect(equal(0, -0)).toBe(true);
    expect(equal([NaN], [NaN])).toBe(true);
  });
});

describe("equal — objects & arrays", () => {
  it("compares nested plain objects deeply", () => {
    expect(equal({ a: 1, b: { c: [1, 2] } }, { a: 1, b: { c: [1, 2] } })).toBe(true);
    expect(equal({ a: 1, b: { c: [1, 2] } }, { a: 1, b: { c: [1, 3] } })).toBe(false);
  });

  it("is order-independent for object keys but not for arrays", () => {
    expect(equal({ a: 1, b: 2 }, { b: 2, a: 1 })).toBe(true);
    expect(equal([1, 2], [2, 1])).toBe(false);
  });

  it("detects extra or missing keys", () => {
    expect(equal({ a: 1 }, { a: 1, b: 2 })).toBe(false);
    expect(equal({ a: 1, b: undefined }, { a: 1 })).toBe(false);
  });

  it("compares symbol keys", () => {
    const s = Symbol("k");
    expect(equal({ [s]: 1 }, { [s]: 1 })).toBe(true);
    expect(equal({ [s]: 1 }, { [s]: 2 })).toBe(false);
  });

  it("requires the same constructor", () => {
    class A {
      x = 1;
    }
    class B {
      x = 1;
    }
    expect(equal(new A(), new A())).toBe(true);
    expect(equal(new A(), new B())).toBe(false);
    expect(equal({ x: 1 }, new A())).toBe(false);
  });
});

describe("equal — built-in types", () => {
  it("Date by timestamp", () => {
    expect(equal(new Date(1000), new Date(1000))).toBe(true);
    expect(equal(new Date(1000), new Date(2000))).toBe(false);
  });

  it("RegExp by source and flags", () => {
    expect(equal(/ab+c/gi, /ab+c/gi)).toBe(true);
    expect(equal(/ab+c/g, /ab+c/i)).toBe(false);
  });

  it("Map by entries (identity keys, deep values)", () => {
    expect(equal(new Map([["a", { n: 1 }]]), new Map([["a", { n: 1 }]]))).toBe(true);
    expect(equal(new Map([["a", 1]]), new Map([["a", 2]]))).toBe(false);
    expect(equal(new Map([["a", 1]]), new Map([["b", 1]]))).toBe(false);
    expect(equal(new Map([["a", 1]]), new Map())).toBe(false);
  });

  it("Set by members", () => {
    expect(equal(new Set([1, 2, 3]), new Set([3, 2, 1]))).toBe(true);
    expect(equal(new Set([1, 2]), new Set([1, 2, 3]))).toBe(false);
  });

  it("typed arrays and ArrayBuffer by bytes", () => {
    expect(equal(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 3]))).toBe(true);
    expect(equal(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 4]))).toBe(false);
    expect(equal(new Int16Array([1]).buffer, new Int16Array([1]).buffer)).toBe(true);
    // different views/constructors are not equal
    expect(equal(new Uint8Array([1, 0]), new Uint16Array([1]))).toBe(false);
  });
});

describe("equal — circular references", () => {
  it("handles self-referential structures without overflowing", () => {
    const a: Record<string, unknown> = { name: "x" };
    a.self = a;
    const b: Record<string, unknown> = { name: "x" };
    b.self = b;
    expect(equal(a, b)).toBe(true);

    const c: Record<string, unknown> = { name: "y" };
    c.self = c;
    expect(equal(a, c)).toBe(false);
  });

  it("handles mutual cycles through arrays", () => {
    const a: unknown[] = [1];
    a.push(a);
    const b: unknown[] = [1];
    b.push(b);
    expect(equal(a, b)).toBe(true);
  });
});
