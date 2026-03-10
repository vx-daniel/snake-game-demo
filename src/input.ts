import type { Direction } from "./game";

const OPPOSITES: Record<Direction, Direction> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

const KEY_MAP: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

export function changeDirection(
  currentDir: Direction,
  newDir: Direction,
): Direction {
  return OPPOSITES[currentDir] === newDir ? currentDir : newDir;
}

export function keyToDirection(key: string): Direction | null {
  return KEY_MAP[key] ?? null;
}

export type InputQueue = Direction[];

export function createInputQueue(): InputQueue {
  return [];
}

export function enqueueDirection(
  queue: InputQueue,
  currentDir: Direction,
  newDir: Direction,
): InputQueue {
  if (queue.length >= 2) return queue;
  const lastDir = queue.length > 0 ? queue[queue.length - 1] : currentDir;
  const validated = changeDirection(lastDir, newDir);
  if (validated === lastDir) return queue;
  return [...queue, validated];
}

export function dequeueDirection(queue: InputQueue): {
  direction: Direction | null;
  queue: InputQueue;
} {
  if (queue.length === 0) return { direction: null, queue };
  const [direction, ...rest] = queue;
  return { direction, queue: rest };
}
