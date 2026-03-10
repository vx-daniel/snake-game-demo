import type { Direction, GameState } from "./game";
import {
  checkEating,
  checkSelfCollision,
  checkWallCollision,
  GRID_HEIGHT,
  GRID_WIDTH,
  handleDeath,
  moveSnake,
} from "./game";

export const TICK_INTERVAL_MS = 125; // 8 ticks/sec

export function tick(state: GameState, inputQueue: Direction[]): Direction[] {
  if (state.gameOver) return inputQueue;

  // Dequeue one direction per tick
  if (inputQueue.length > 0) {
    state.direction = inputQueue[0];
    inputQueue = inputQueue.slice(1);
  }

  moveSnake(state);

  const head = state.snake[0];
  const gridSize = { width: GRID_WIDTH, height: GRID_HEIGHT };

  if (checkWallCollision(head, gridSize) || checkSelfCollision(state.snake)) {
    handleDeath(state);
    return inputQueue;
  }

  checkEating(state, gridSize);
  return inputQueue;
}

export function shouldTick(accumulated: number): {
  tick: boolean;
  remaining: number;
} {
  if (accumulated >= TICK_INTERVAL_MS) {
    return { tick: true, remaining: accumulated - TICK_INTERVAL_MS };
  }
  return { tick: false, remaining: accumulated };
}
