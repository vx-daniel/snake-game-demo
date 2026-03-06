// Barrel file — re-exports all public game-logic modules.
// game.ts is the canonical source for GameState types.

// Core game-state types + game functions
export type { GameState, PlayingState, GameOverState } from './game';
export { createGame, tick } from './game';

// renderer
export { renderGame } from './renderer';

// grid utilities
export type { GridConfig } from './grid';
export { createGrid, isInBounds, randomPoint, randomPointExcluding } from './grid';

// snake utilities
export type { Snake } from './snake';
export {
  createSnake,
  moveSnake,
  growSnake,
  changeDirection,
  snakeHead,
  snakeBody,
  snakeCollidesWithSelf,
} from './snake';

// food utilities
export type { Food } from './food';
export { spawnFood, isFoodEaten } from './food';

// input
export * from './input';

// score
export * from './score';

// difficulty
export * from './difficulty';

// types.ts helpers
export type { Point, Direction } from './types';
export { movePoint, pointsEqual, oppositeDirection } from './types';
