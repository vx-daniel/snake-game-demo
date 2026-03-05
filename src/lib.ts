// Barrel file — re-exports all public game-logic modules.
// renderer.ts is the canonical source for shared game-state types,
// so we export it first and then selectively re-export non-conflicting
// symbols from the other modules.

// Core game-state types + rendering
export * from './renderer';

// game.ts re-exports GameState (already covered) plus createGame / tick
export { createGame, tick } from './game';

// grid utilities (GridConfig type already exported from renderer)
export { createGrid, isInBounds, randomPoint, randomPointExcluding } from './grid';

// snake utilities (Snake type conflicts with renderer — export functions only)
export {
  createSnake,
  moveSnake,
  growSnake,
  changeDirection,
  snakeHead,
  snakeBody,
  snakeCollidesWithSelf,
} from './snake';

// food utilities (Food type conflicts with renderer — export functions only)
export { spawnFood, isFoodEaten } from './food';

// input
export * from './input';

// score
export * from './score';

// difficulty
export * from './difficulty';

// types.ts helpers (Point/Direction already exported from renderer)
export { movePoint, pointsEqual, oppositeDirection } from './types';
