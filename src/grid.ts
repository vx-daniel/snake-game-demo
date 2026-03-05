import type { Point } from './types';
import { pointsEqual } from './types';

export type GridConfig = { width: number; height: number };

export function createGrid(width: number, height: number): GridConfig {
  if (!Number.isInteger(width) || width <= 0) {
    throw new Error(`Invalid grid width: ${width}`);
  }
  if (!Number.isInteger(height) || height <= 0) {
    throw new Error(`Invalid grid height: ${height}`);
  }
  return { width, height };
}

export function isInBounds(point: Point, grid: GridConfig): boolean {
  return point.x >= 0 && point.x < grid.width &&
         point.y >= 0 && point.y < grid.height;
}

export function randomPoint(grid: GridConfig): Point {
  return {
    x: Math.floor(Math.random() * grid.width),
    y: Math.floor(Math.random() * grid.height),
  };
}

export function randomPointExcluding(grid: GridConfig, excluded: Point[]): Point {
  const totalCells = grid.width * grid.height;
  if (excluded.length >= totalCells) {
    // Check if truly all points are excluded
    let availableCount = 0;
    for (let x = 0; x < grid.width; x++) {
      for (let y = 0; y < grid.height; y++) {
        if (!excluded.some(e => pointsEqual(e, { x, y }))) {
          availableCount++;
        }
      }
    }
    if (availableCount === 0) {
      throw new Error('No available points: grid is fully excluded');
    }
  }

  let candidate: Point;
  do {
    candidate = randomPoint(grid);
  } while (excluded.some(e => pointsEqual(e, candidate)));

  return candidate;
}
