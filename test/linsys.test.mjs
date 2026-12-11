import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const L = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("a 2x2 system", () => {
  const x = L.solve([[2, 1], [1, 3]], [5, 10]);
  close(x[0], 1, 1e-12, "x");
  close(x[1], 3, 1e-12, "y");
});

test("a 3x3 system", () => {
  const A = [[2, 1, -1], [-3, -1, 2], [-2, 1, 2]];
  const b = [8, -11, -3];
  const x = L.solve(A, b);
  close(x[0], 2, 1e-9, "x");
  close(x[1], 3, 1e-9, "y");
  close(x[2], -1, 1e-9, "z");
});

test("a zero on the diagonal forces a row swap", () => {
  const x = L.solve([[0, 1], [1, 0]], [2, 3]);
  close(x[0], 3, 1e-12, "x");
  close(x[1], 2, 1e-12, "y");
  const A3 = [[0, 2, 1], [1, 1, 1], [2, 1, 3]];
  const b3 = [5, 6, 13];
  const y = L.solve(A3, b3);
  A3.forEach((row, i) => {
    const got = row.reduce((sum, v, c) => sum + v * y[c], 0);
    close(got, b3[i], 1e-9, `equation ${i + 1} holds after the row swap`);
  });
});

test("a tiny leading entry does not destroy the answer", () => {
  const x = L.solve([[1e-16, 1], [1, 1]], [1, 2]);
  close(x[0], 1, 1e-6, "x");
  close(x[1], 1, 1e-6, "y");
});

test("a singular system is refused, not answered with garbage", () => {
  assert.throws(() => L.solve([[1, 2], [2, 4]], [3, 6]), /singular/);
  assert.throws(() => L.solve([[1, 1], [1, 1]], [1, 2]), /singular/);
});

test("malformed input is refused", () => {
  assert.throws(() => L.solve([], []), /square/);
  assert.throws(() => L.solve([[1, 2, 3], [4, 5, 6]], [1, 2]), /square/, "non-square matrix");
  assert.throws(() => L.solve([[1, 2], [3, 4]], [1]), /square/, "wrong right-hand side length");
});

test("300 random systems are solved to the residual", () => {
  let seed = 8642;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  let solved = 0;
  for (let i = 0; i < 300; i += 1) {
    const n = 2 + Math.floor(rnd() * 3);
    const A = [];
    for (let r = 0; r < n; r += 1) {
      const row = [];
      for (let c = 0; c < n; c += 1) row.push(Math.round((rnd() * 20 - 10) * 10) / 10);
      A.push(row);
    }
    const want = [];
    for (let c = 0; c < n; c += 1) want.push(Math.round((rnd() * 20 - 10) * 10) / 10);
    const b = A.map(row => row.reduce((s, v, c) => s + v * want[c], 0));
    let x;
    try { x = L.solve(A, b); } catch { continue; }
    for (let c = 0; c < n; c += 1) close(x[c], want[c], 1e-6, `component ${c}`);
    solved += 1;
  }
  assert.ok(solved > 200, `solved ${solved} random systems`);
});

test("the original matrix is not modified", () => {
  const A = [[2, 1], [1, 3]];
  const copy = JSON.stringify(A);
  L.solve(A, [5, 10]);
  assert.equal(JSON.stringify(A), copy);
});