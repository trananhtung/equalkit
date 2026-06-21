import { describe, it, expect } from "vitest";
import { clone, equal } from "../src/index.js";

describe("clone — primitives & functions", () => {
  it("returns primitives unchanged", () => {
    expect(clone(1)).toBe(1);
    expect(clone("x")).toBe("x");
    expect(clone(null)).toBe(null);
    expect(clone(undefined)).toBe(undefined);
  });

  it("carries functions and symbols by reference (structuredClone would throw)", () => {
    const fn = () => 42;
    const obj = { fn, [Symbol.for("s")]: 1 };
    const copy = clone(obj);
    expect(copy.fn).toBe(fn);
    expect(copy).not.toBe(obj);
  });
});

describe("clone — deep independence", () => {
  it("produces a structurally equal but independent copy", () => {
    const original = { a: [1, 2, { b: 3 }], when: new Date(0), re: /x/g };
    const copy = clone(original);
    expect(equal(copy, original)).toBe(true);
    expect(copy).not.toBe(original);
    expect(copy.a).not.toBe(original.a);
    expect(copy.a[2]).not.toBe(original.a[2]);

    copy.a.push(99);
    (copy.a[2] as { b: number }).b = 100;
    expect(original.a).toHaveLength(3);
    expect((original.a[2] as { b: number }).b).toBe(3);
  });

  it("clones Date and RegExp into new instances", () => {
    const d = new Date(123);
    const r = /ab/gi;
    expect(clone(d)).not.toBe(d);
    expect(clone(d).getTime()).toBe(123);
    expect(clone(r)).not.toBe(r);
    expect(clone(r).flags).toBe("gi");
  });
});

describe("clone — collections & binary", () => {
  it("clones Map and Set deeply", () => {
    const m = new Map<string, { n: number }>([["a", { n: 1 }]]);
    const mc = clone(m);
    expect(mc).not.toBe(m);
    expect(mc.get("a")).not.toBe(m.get("a"));
    expect(equal(mc, m)).toBe(true);

    // Set members are cloned (new references); Set equality is by identity,
    // so we check structure via the materialized members instead.
    const inner = { x: 1 };
    const s = new Set([inner]);
    const sc = clone(s);
    expect(sc).not.toBe(s);
    const member = [...sc][0] as { x: number };
    expect(member).not.toBe(inner);
    expect(equal(member, inner)).toBe(true);

    // A Set of primitives clones to a fully equal Set.
    expect(equal(clone(new Set([1, 2, 3])), new Set([1, 2, 3]))).toBe(true);
  });

  it("clones typed arrays and ArrayBuffer independently", () => {
    const ta = new Uint8Array([1, 2, 3]);
    const tc = clone(ta);
    expect(tc).not.toBe(ta);
    expect(Array.from(tc)).toEqual([1, 2, 3]);
    tc[0] = 9;
    expect(ta[0]).toBe(1);

    const buf = new Uint16Array([1, 2]).buffer;
    const bc = clone(buf);
    expect(bc).not.toBe(buf);
    expect(equal(bc, buf)).toBe(true);
  });
});

describe("clone — prototype & circular", () => {
  it("preserves the prototype of class instances", () => {
    class Point {
      constructor(
        public x: number,
        public y: number,
      ) {}
      sum() {
        return this.x + this.y;
      }
    }
    const p = new Point(1, 2);
    const c = clone(p);
    expect(c).toBeInstanceOf(Point);
    expect(c.sum()).toBe(3);
    expect(c).not.toBe(p);
  });

  it("handles circular references and preserves shared identity", () => {
    const a: Record<string, unknown> = { name: "x" };
    a.self = a;
    const c = clone(a) as Record<string, unknown>;
    expect(c.self).toBe(c); // cycle rewired to the copy
    expect(c).not.toBe(a);

    const shared = { v: 1 };
    const g = clone({ p: shared, q: shared });
    expect(g.p).toBe(g.q); // shared reference stays shared
  });
});
