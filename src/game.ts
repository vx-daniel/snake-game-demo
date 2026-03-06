import type { Snake } from './snake.ts';
import { createSnake, moveSnake, growSnake, snakeCollidesWithSelf, snakeHead } from './snake.ts';
import type { Food } from './food.ts';
import { spawnFood, isFoodEaten } from './food.ts';
import type { GridConfig } from './grid.ts';
import { createGrid, isInBounds } from './grid.ts';

export type { Snake, Food, GridConfig };

export type PlayingState = {
  status: 'playing';
  snake: Snake;
  food: Food;
  grid: GridConfig;
  score: number;
};

export type GameOverState = {
  status: 'gameover';
  snake: Snake;
  grid: GridConfig;
  score: number;
  reason: string;
};

export type GameState = PlayingState | GameOverState;

export function createGame(gridWidth: number, gridHeight: number): GameState {
  const grid = createGrid(gridWidth, gridHeight);
  const center = { x: Math.floor(gridWidth / 2), y: Math.floor(gridHeight / 2) };
  const snake = createSnake(center, 'RIGHT', 3);
  const food = spawnFood(grid, snake.body);
  if (!food) throw new Error('Could not spawn initial food');
  return { status: 'playing', snake, food, grid, score: 0 };
}

export function tick(state: GameState): GameState {
  if (state.status === 'gameover') return state;

  const { snake, grid, food, score } = state;

  // Move snake forward (without growing) to get new head position
  const movedSnake = moveSnake(snake);
  const newHead = snakeHead(movedSnake);

  // Wall collision
  if (!isInBounds(newHead, grid)) {
    return { status: 'gameover', snake: movedSnake, grid, score, reason: 'wall' };
  }

  // Check food after moving
  const ateFood = isFoodEaten(food, newHead);

  // Grow snake if food eaten (replaces the move we already did)
  const finalSnake = ateFood ? growSnake(snake) : movedSnake;

  // Self collision (check after deciding grow vs move)
  if (snakeCollidesWithSelf(finalSnake)) {
    return { status: 'gameover', snake: finalSnake, grid, score, reason: 'self' };
  }

  const newScore = ateFood ? score + food.value : score;
  const newFood = ateFood ? (spawnFood(grid, finalSnake.body) ?? food) : food;

  return { status: 'playing', snake: finalSnake, food: newFood, grid, score: newScore };
}
