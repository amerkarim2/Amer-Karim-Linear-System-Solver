# Amer Karim - Linear System Solver

Solve a square system of linear equations with Gaussian elimination and partial pivoting: statics
equilibrium equations, circuit mesh equations, any n up to what the page can take. Every number on the
page comes from `lib.js`, the file the test suite runs.

Built by **Amer Karim**.

- Live page: https://amerkarim114-hab.github.io/Amer-Karim-Linear-System-Solver/
- Source: https://github.com/amerkarim114-hab/Amer-Karim-Linear-System-Solver

## Worked examples the tests assert

- **2x + y = 5, x + 3y = 10:** x = **1**, y = **3**.
- **2x + y − z = 8, −3x − y + 2z = −11, −2x + y + 2z = −3:** x = **2**, y = **3**, z = **−1**.
- **y = 2, x = 3** written as a matrix with a zero on the diagonal: the solver swaps the rows and
  returns x = 3, y = 2.
- A 3x3 with a zero in the first pivot position is solved, and the tests check all three original
  equations hold afterwards rather than trusting one number.
- **1e-16 in the leading position** does not wreck the answer: partial pivoting gives x = 1, y = 1 to
  within 1e-6, where plain elimination would lose the answer entirely.

## What the tests also check

- **Singular systems are refused**: [[1,2],[2,4]] and [[1,1],[1,1]] throw instead of returning a
  plausible wrong answer.
- Malformed input is refused: an empty system, a non-square matrix, and a right-hand side of the wrong
  length.
- 300 seeded random systems (2x2 to 4x4) built from a known solution are solved back to that solution
  component by component, at least 200 of them.
- The matrix you pass in is not modified, so the page can reuse it.

This repo needed no bug fix in the library: the suite passed against the shipped code once one of my
own expectations was replaced by a residual check (I had guessed the wrong answer for the 3x3 swap
case; the solver was right).

## Tests

```bash
npm test          # node --test, 8 groups
```

## Layout

```
index.html   the page: matrix and right-hand side inputs, the solution
lib.js       the solver (browser global, or require in Node)
test/        node:test suite against lib.js
```

## Limits

- Square systems only, real numbers only.
- A pivot below 1e-12 counts as zero, so a genuinely near-singular system is refused rather than
  solved to garbage.
- No least squares for over-determined systems and no eigenvalue work.

## License

MIT, Copyright (c) 2026 Amer Karim. See [LICENSE](LICENSE).