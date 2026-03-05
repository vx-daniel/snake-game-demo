import { describe, expect, it } from 'bun:test';
import { createGrid, isInBounds, randomPoint, randomPointExcluding } from '../src/grid';

describe('createGrid', () => {
  it('returns correct GridConfig for createGrid(10, 10)', () => {
    expect(createGrid(10, 10)).toEqual({ width: 10, height: 10 });
  });

  it('throws on non-positive width', () => {
    expect(() => createGrid(0, 10)).toThrow();
    expect(() => createGrid(-1, 10)).toThrow();
  });

  it('throws on non-positive height', () => {
    expect(() => createGrid(10, 0)).toThrow();
    expect(() => createGrid(10, -1)).toThrow();
  });
});

describe('isInBounds', () => {
  const grid = createGrid(10, 10);

  it('returns true for (0,0)', () => {
    expect(isInBounds({ x: 0, y: 0 }, grid)).toBe(true);
  });

  it('returns true for (9,9)', () => {
    expect(isInBounds({ x: 9, y: 9 }, grid)).toBe(true);
  });

  it('returns false for (10,0)', () => {
    expect(isInBounds({ x: 10, y: 0 }, grid)).toBe(false);
  });

  it('returns false for (0,10)', () => {
    expect(isInBounds({ x: 0, y: 10 }, grid)).toBe(false);
  });

  it('returns false for (-1,0)', () => {
    expect(isInBounds({ x: -1, y: 0 }, grid)).toBe(false);
  });
});

describe('randomPoint', () => {
  it('always returns an in-bounds point', () => {
    const grid = createGrid(10, 10);
    for (let i = 0; i < 100; i++) {
      const p = randomPoint(grid);
      expect(isInBounds(p, grid)).toBe(true);
    }
  });
});

describe('randomPointExcluding', () => {
  it('never returns an excluded point', () => {
    const grid = createGrid(2, 2);
    // Exclude 3 of 4 points: (0,0), (0,1), (1,0)
    const excluded = [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 0 }];
    for (let i = 0; i < 50; i++) {
      const p = randomPointExcluding(grid, excluded);
      expect(p).toEqual({ x: 1, y: 1 });
    }
  });

  it('throws when all points are excluded', () => {
    const grid = createGrid(2, 2);
    const excluded = [
      { x: 0, y: 0 }, { x: 0, y: 1 },
      { x: 1, y: 0 }, { x: 1, y: 1 },
    ];
    expect(() => randomPointExcluding(grid, excluded)).toThrow();
  });
});
