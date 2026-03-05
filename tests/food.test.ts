import { describe, it, expect } from 'bun:test';
import { spawnFood, isFoodEaten } from '../src/food';
import { createGrid } from '../src/grid';
import type { Point } from '../src/types';

describe('spawnFood', () => {
  it('returns food with value 1', () => {
    const grid = createGrid(5, 5);
    const food = spawnFood(grid, []);
    expect(food).not.toBeNull();
    expect(food!.value).toBe(1);
  });

  it('returns food position within grid bounds', () => {
    const grid = createGrid(5, 5);
    const food = spawnFood(grid, []);
    expect(food).not.toBeNull();
    expect(food!.position.x).toBeGreaterThanOrEqual(0);
    expect(food!.position.x).toBeLessThan(5);
    expect(food!.position.y).toBeGreaterThanOrEqual(0);
    expect(food!.position.y).toBeLessThan(5);
  });

  it('returns food at the only unoccupied position', () => {
    const grid = createGrid(2, 2);
    // Occupy all but (1, 1)
    const occupied: Point[] = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
    ];
    const food = spawnFood(grid, occupied);
    expect(food).not.toBeNull();
    expect(food!.position).toEqual({ x: 1, y: 1 });
  });

  it('returns null when grid is fully occupied', () => {
    const grid = createGrid(2, 2);
    const occupied: Point[] = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ];
    const food = spawnFood(grid, occupied);
    expect(food).toBeNull();
  });
});

describe('isFoodEaten', () => {
  it('returns true when food position equals snake head', () => {
    const food = { position: { x: 3, y: 4 }, value: 1 };
    expect(isFoodEaten(food, { x: 3, y: 4 })).toBe(true);
  });

  it('returns false when food position differs from snake head', () => {
    const food = { position: { x: 3, y: 4 }, value: 1 };
    expect(isFoodEaten(food, { x: 2, y: 4 })).toBe(false);
  });
});
