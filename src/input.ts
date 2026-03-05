import { type Direction, oppositeDirection } from './types';
import { type GameState, tick } from './game';

export type InputQueue = {
  directions: Direction[];
  currentDirection: Direction;
};

export function createInputQueue(initialDirection: Direction): InputQueue {
  return { directions: [], currentDirection: initialDirection };
}

export function enqueueDirection(queue: InputQueue, direction: Direction): InputQueue {
  if (queue.directions.length >= 2) return queue;
  const lastDir = queue.directions.length > 0
    ? queue.directions[queue.directions.length - 1]
    : queue.currentDirection;
  if (direction === oppositeDirection(lastDir)) return queue;
  return { ...queue, directions: [...queue.directions, direction] };
}

export function dequeueDirection(queue: InputQueue): { direction: Direction | null; queue: InputQueue } {
  if (queue.directions.length === 0) return { direction: null, queue };
  const [direction, ...rest] = queue.directions;
  return { direction, queue: { ...queue, directions: rest } };
}

export function processInput(
  gameState: GameState,
  queue: InputQueue,
): { state: GameState; queue: InputQueue } {
  if (gameState.status === 'gameover') return { state: gameState, queue };

  const { direction, queue: nextQueue } = dequeueDirection(queue);

  let state: GameState = gameState;
  let updatedQueue = nextQueue;

  if (direction !== null) {
    state = {
      ...state,
      snake: { ...state.snake, direction },
    };
    updatedQueue = { ...updatedQueue, currentDirection: direction };
  }

  state = tick(state);
  return { state, queue: updatedQueue };
}
