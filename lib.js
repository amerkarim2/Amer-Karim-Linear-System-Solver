// Amer Karim Linear System Solver - two or three equations in as many unknowns, solved by elimination,
// with the determinant, the kind of solution, and the steps written out (no DOM)
(function (root) {
  'use strict';

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }

  function checkMatrix(rows) {
    if (!Array.isArray(rows) || rows.length === 0) throw new Error('مفيش معادلات');
    var n = rows.length;
    if (n > 3) throw new Error('الأداة دي بتحل لحد ثلاث معادلات');
    var out = rows.map(function (row, i) {
      if (!Array.isArray(row) || row.length !== n + 1) {
        throw new Error('كل معادلة لازم يكون فيها ' + n + ' مجهول والطرف الثابت');
      }
      return row.map(function (v, j) { return num(v, 'المعادلة ' + (i + 1) + ' الحد ' + (j + 1)); });
    });
    return out;
  }

  // the determinant takes the square coefficient matrix, without the constant column
  function determinant(matrix) {
    if (!Array.isArray(matrix) || matrix.length === 0) throw new Error('مفيش مصفوفة');
    var n = matrix.length;
    var m = matrix.map(function (row, i) {
      if (!Array.isArray(row) || row.length !== n) throw new Error('المحدد لازم يكون من مصفوفة مربعة');
      return row.map(function (v, j) { return num(v, 'الصف ' + (i + 1) + ' العمود ' + (j + 1)); });
    });
    if (n === 1) return m[0][0];
    if (n === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];
    return m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
      - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
      + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  }

  function solve(rows) {
    var m = checkMatrix(rows);
    var n = m.length;
    var det = determinant(m.map(function (r) { return r.slice(0, n); }));
    var steps = [];
    if (Math.abs(det) < 1e-12) {
      // no single solution: say which of the two degenerate cases it is
      var augmented = m.map(function (r) { return r.slice(); });
      var rankA = rank(augmented.map(function (r) { return r.slice(0, n); }));
      var rankB = rank(augmented);
      return {
        kind: rankB > rankA ? 'none' : 'infinite',
        determinant: det,
        solution: null,
        steps: ['المحدد صفر، فمفيش حل وحيد', rankB > rankA ? 'الطرف الثابت مش متسق مع المعادلات، فمفيش حل' : 'المعادلات مترابطة، وفيها عدد لا نهائي من الحلول']
      };
    }
    // Gauss-Jordan on the augmented matrix
    var a = m.map(function (r) { return r.slice(); });
    for (var col = 0; col < n; col++) {
      var pivot = col;
      for (var r2 = col + 1; r2 < n; r2++) if (Math.abs(a[r2][col]) > Math.abs(a[pivot][col])) pivot = r2;
      if (pivot !== col) { var tmp = a[col]; a[col] = a[pivot]; a[pivot] = tmp; steps.push('بدّلنا المعادلة ' + (col + 1) + ' مع ' + (pivot + 1)); }
      var p = a[col][col];
      for (var c2 = col; c2 <= n; c2++) a[col][c2] /= p;
      for (var r3 = 0; r3 < n; r3++) {
        if (r3 === col) continue;
        var f = a[r3][col];
        if (f === 0) continue;
        for (var c3 = col; c3 <= n; c3++) a[r3][c3] -= f * a[col][c3];
        steps.push('طرحنا ' + f + ' من المعادلة ' + (r3 + 1) + ' في المعادلة ' + (col + 1));
      }
    }
    var solution = [];
    for (var i = 0; i < n; i++) solution.push(a[i][n]);
    return { kind: 'unique', determinant: det, solution: solution, steps: steps };
  }

  function rank(matrix) {
    var m = matrix.map(function (r) { return r.slice(); });
    var rows = m.length, cols = m[0].length;
    var r = 0;
    for (var c = 0; c < cols && r < rows; c++) {
      var pivot = -1;
      for (var i = r; i < rows; i++) if (Math.abs(m[i][c]) > 1e-12) { pivot = i; break; }
      if (pivot === -1) continue;
      var tmp = m[r]; m[r] = m[pivot]; m[pivot] = tmp;
      var p = m[r][c];
      for (var j = c; j < cols; j++) m[r][j] /= p;
      for (var k = 0; k < rows; k++) {
        if (k === r) continue;
        var f = m[k][c];
        if (Math.abs(f) < 1e-12) continue;
        for (var j2 = c; j2 < cols; j2++) m[k][j2] -= f * m[r][j2];
      }
      r++;
    }
    return r;
  }

  function check(rows, solution) {
    var m = checkMatrix(rows);
    return m.map(function (row, i) {
      var sum = 0;
      for (var j = 0; j < solution.length; j++) sum += row[j] * solution[j];
      return { equation: i + 1, computed: sum, expected: row[row.length - 1], difference: sum - row[row.length - 1] };
    });
  }

  function twoByTwo(a, b, c, d, e, f) {
    return solve([[a, b, c], [d, e, f]]);
  }

  var api = {
    solve: solve,
    determinant: determinant,
    rank: rank,
    check: check,
    twoByTwo: twoByTwo
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.LinearSystems = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);