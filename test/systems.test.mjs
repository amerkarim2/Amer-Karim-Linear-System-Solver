import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const S = require("../lib.js");

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} should be ${b}`);

test("two equations with one answer", () => {
  const r = S.twoByTwo(2, 3, 12, 1, -1, 1);
  assert.equal(r.kind, "unique");
  close(r.solution[0], 3);
  close(r.solution[1], 2);
  close(r.determinant, -5);
});

test("three equations with one answer", () => {
  const r = S.solve([[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]]);
  assert.equal(r.kind, "unique");
  close(r.solution[0], 1);
  close(r.solution[1], 2);
  close(r.solution[2], 3);
  close(r.determinant, 7);
});

test("the answer satisfies every equation", () => {
  const rows = [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]];
  const r = S.solve(rows);
  const c = S.check(rows, r.solution);
  c.forEach((row) => close(row.difference, 0, 1e-9));
});

test("parallel equations have no answer", () => {
  const r = S.solve([[1, 1, 2], [2, 2, 5]]);
  assert.equal(r.kind, "none");
  assert.equal(r.solution, null);
  close(r.determinant, 0);
});

test("the same equation twice has infinitely many answers", () => {
  const r = S.solve([[1, 1, 2], [2, 2, 4]]);
  assert.equal(r.kind, "infinite");
  assert.equal(r.solution, null);
});

test("the determinant of the coefficient matrix alone", () => {
  close(S.determinant([[2, 3], [1, -1]]), -5);
  close(S.determinant([[1, 0, 0], [0, 1, 0], [0, 0, 1]]), 1);
  close(S.determinant([[2, 0, 0], [0, 3, 0], [0, 0, 4]]), 24);
});

test("what it refuses", () => {
  assert.throws(() => S.solve([]), /مفيش معادلات/);
  assert.throws(() => S.solve([[1, 2, 3], [4, 5, 6], [7, 8, 9], [1, 1, 1]]), /لحد ثلاث معادلات/);
  assert.throws(() => S.solve([[1, 2], [3, 4]]), /لازم يكون فيها 2 مجهول/);
  assert.throws(() => S.solve([["a", 1, 2], [1, 1, 1]]), /لازم يكون رقم/);
  assert.throws(() => S.determinant([[1, 2, 3]]), /مصفوفة مربعة/);
  assert.throws(() => S.determinant([]), /مفيش مصفوفة/);
});

test("the file defines the global for a bare page with no module", () => {
  const code = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const box = { Math: Math, Number: Number, Array: Array, isFinite: isFinite };
  box.globalThis = box;
  vm.createContext(box);
  vm.runInContext(code, box);
  assert.equal(typeof box.LinearSystems.solve, "function");
  const r = box.LinearSystems.twoByTwo(2, 3, 12, 1, -1, 1);
  close(r.solution[0], 3);
  close(r.solution[1], 2);
});