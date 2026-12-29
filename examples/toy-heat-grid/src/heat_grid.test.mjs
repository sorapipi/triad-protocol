import test from "node:test";
import assert from "node:assert/strict";
import { stepHeat2D } from "./heat_grid.mjs";

test("preserves uniform steady-state grid exactly", () => {
  const grid = [
    [10, 10, 10],
    [10, 10, 10],
    [10, 10, 10],
  ];
  const next = stepHeat2D(grid, { alpha: 0.1, dx: 1.0, dt: 1.0 });
  assert.deepEqual(next, grid);
});

test("diffuses center impulse symmetrically while preserving boundary", () => {
  const grid = [
    [0, 0, 0],
    [0, 100, 0],
    [0, 0, 0],
  ];
  const next = stepHeat2D(grid, { alpha: 0.2, dx: 1.0, dt: 1.0 });
  assert.equal(next[1][1], 20);
  assert.deepEqual(next[0], [0, 0, 0]);
  assert.deepEqual(next[2], [0, 0, 0]);
});

test("rejects parameters that violate the 2D CFL stability criterion (r > 0.25)", () => {
  const grid = [
    [0, 0, 0],
    [0, 10, 0],
    [0, 0, 0],
  ];
  assert.throws(
    () => stepHeat2D(grid, { alpha: 0.5, dx: 1.0, dt: 1.0 }),
    /CFL stability violated/,
  );
});

test("rejects non-positive or non-finite physical parameters (caught by blind review F1)", () => {
  const grid = [
    [0, 0, 0],
    [0, 1, 0],
    [0, 0, 0],
  ];
  assert.throws(() => stepHeat2D(grid, { alpha: 0.1, dx: 0, dt: 0.1 }), /dx must be/);
  assert.throws(() => stepHeat2D(grid, { alpha: -0.1, dx: 1.0, dt: 0.1 }), /alpha must be/);
  assert.throws(() => stepHeat2D(grid, { alpha: 0.1, dx: 1.0, dt: Number.NaN }), /dt must be/);
});

test("rejects ragged or non-finite grids (caught by blind review F2)", () => {
  assert.throws(() => stepHeat2D([[0, 0], [0]], { alpha: 0.1, dx: 1.0, dt: 0.1 }), /rectangular/);
  assert.throws(
    () => stepHeat2D([[0, 0, 0], [0, Number.POSITIVE_INFINITY, 0], [0, 0, 0]], { alpha: 0.1, dx: 1.0, dt: 0.1 }),
    /finite number/,
  );
});
