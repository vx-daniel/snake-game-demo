import type { Point } from './types';
import { pointsEqual } from './types';
import type { GridConfig } from './grid';
import { randomPointExcluding } from './grid';

export type Food = { position: Point; value: number };

export function spawnFood(grid: GridConfig, occupied: Point[]): Food | null {
  try {
    const position = randomPointExcluding(grid, occupied);
    return { position, value: 1 };
  } catch {
    return null;
  }
}

export function isFoodEaten(food: Food, snakeHead: Point): boolean {
  return pointsEqual(food.position, snakeHead);
}
