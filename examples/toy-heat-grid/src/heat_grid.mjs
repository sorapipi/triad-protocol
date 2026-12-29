/**
 * Toy 2D Explicit Heat-Diffusion Step Solver (100% fictional clean-room demo)
 *
 * Updates interior cells of a 2D temperature grid using a 5-point finite-difference stencil
 * with fixed Dirichlet boundary conditions (outer perimeter remains unchanged).
 */

export function stepHeat2D(grid, { alpha, dx, dt }) {
  if (!Array.isArray(grid) || grid.length === 0 || !Array.isArray(grid[0]) || grid[0].length === 0) {
    throw new RangeError("grid must be a non-empty 2D numeric array");
  }

  const rows = grid.length;
  const cols = grid[0].length;
  for (let r = 0; r < rows; r += 1) {
    if (!Array.isArray(grid[r]) || grid[r].length !== cols) {
      throw new RangeError(`grid must be rectangular (row ${r} has inconsistent length)`);
    }
    for (let c = 0; c < cols; c += 1) {
      if (typeof grid[r][c] !== "number" || !Number.isFinite(grid[r][c])) {
        throw new RangeError(`grid[${r}][${c}] must be a finite number`);
      }
    }
  }

  if (typeof alpha !== "number" || !Number.isFinite(alpha) || alpha <= 0) {
    throw new RangeError("alpha must be a finite positive number");
  }
  if (typeof dx !== "number" || !Number.isFinite(dx) || dx <= 0) {
    throw new RangeError("dx must be a finite positive number");
  }
  if (typeof dt !== "number" || !Number.isFinite(dt) || dt <= 0) {
    throw new RangeError("dt must be a finite positive number");
  }

  // 2D explicit finite-difference CFL stability criterion: r = alpha * dt / dx^2 <= 0.25
  const r = (alpha * dt) / (dx * dx);
  if (r > 0.25) {
    throw new RangeError(
      `CFL stability violated: alpha * dt / dx^2 = ${r.toFixed(6)} > 0.25`,
    );
  }

  const next = grid.map((row) => row.slice());
  for (let i = 1; i < rows - 1; i += 1) {
    for (let j = 1; j < cols - 1; j += 1) {
      const laplacian =
        grid[i - 1][j] + grid[i + 1][j] + grid[i][j - 1] + grid[i][j + 1] - 4 * grid[i][j];
      next[i][j] = grid[i][j] + r * laplacian;
    }
  }

  return next;
}
