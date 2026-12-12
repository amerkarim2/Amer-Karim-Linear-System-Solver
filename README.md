# Amer Karim — Linear System Solver

Simultaneous linear equations as a working page: two or three equations in as many unknowns, solved by
elimination, with the determinant, the kind of answer, the substitution check and the steps written out.

Live page: <https://amerkarim2.github.io/Amer-Karim-Linear-System-Solver/>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **Solves 2×2 and 3×3 systems** by Gauss-Jordan elimination with a pivoting step, so a zero in the first
  position is not a dead end.
- **Says which case it is**: a unique answer, no answer at all (parallel equations), or infinitely many (the
  same equation twice). The two degenerate cases are told apart by the rank of the coefficient matrix against
  the rank of the augmented one, not by a guess.
- **The determinant** of the coefficient matrix, computed from the coefficients alone, which is the number a
  student is usually asked for.
- **The substitution check**: the solution put back into every equation with the computed value, the constant
  it should equal, and the difference, which comes out zero.
- **The steps**: each row swap and each row operation, named by the equation numbers it touched.
- Refusals: no equations, more than three, a row with the wrong number of entries, a non-square determinant, and
  text where a number belongs.

## Worked cases

- 2x + 3y = 12 and x − y = 1: x = 3, y = 2, determinant −5.
- x + y + z = 6, 2x − y + z = 3, x + 2y − z = 2: x = 1, y = 2, z = 3, determinant 7.
- x + y = 2 and 2x + 2y = 5 has no solution; x + y = 2 and 2x + 2y = 4 has infinitely many.

## What it does not do

No more than three unknowns, no complex coefficients, no symbolic answers, and no least-squares fit for an
over-determined system. The elimination is floating point, so the page prints the answer rounded to nine
decimal places rather than as an exact fraction.

## Why the numbers can be trusted

`lib.js` holds the maths and is loaded by both the page and the suite. The suite checks a 2×2 and a 3×3 with
their determinants, that the answer satisfies every equation, the no-solution case, the infinite case, three
determinants including an identity and a diagonal, every refusal, and that the file defines its global in a
bare context with no module.

```
npm test
```

## Files

- `lib.js` — the maths, no DOM, works in the page and in Node.
- `index.html` — the page, three sections, Arabic labels, numbers isolated left to right.
- `test/systems.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22 and checks the page still loads `lib.js`.

MIT licensed.