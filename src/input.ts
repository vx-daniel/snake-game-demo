import { type GameState } from './renderer.ts';
import { type Direction } from './types.ts';

export type InputQueue = {
  pending: Direction[];
};

export function createInputQueue(): InputQueue {
  return { pending: [] };
}

export function enqueueDirection(queue: InputQueue, dir: Direction): InputQueue {
  // Only keep the latest direction to avoid queue buildup
  return { pending: [dir] };
}

export function processInput(
  state: GameState,
  queue: InputQueue,
): { state: GameState; queue: InputQueue } {
  if (queue.pending.length === 0 || state.status === 'gameover') {
    return { state, queue: { pending: [] } };
  }

  const [dir, ...rest] = queue.pending;

  // Prevent reversing direction
  const opposite: Record<Direction, Direction> = {
    UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT',
  };
  const currentDir = state.snake.direction;
  if (opposite[dir] === currentDir) {
    return { state, queue: { pending: rest } };
  }

  const newState: GameState = state.status === 'playing'
    ? { ...state, snake: { ...state.snake, direction: dir } }
    : state;

  return { state: newState, queue: { pending: rest } };
}
