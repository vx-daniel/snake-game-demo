import { type GameState } from './renderer.ts';
import { type Direction } from './types.ts';

export type { GameState };

export function createGame(width: number, height: number): GameState {
  const midX = Math.floor(width / 2);
  const midY = Math.floor(height / 2);
  return {
    status: 'playing',
    grid: { width, height },
    snake: {
      segments: [{ x: midX, y: midY }],
      direction: 'RIGHT' as Direction,
    },
    food: { position: { x: Math.floor(width / 4), y: midY } },
    score: 0,
  };
}

export function tick(state: GameState): GameState {
  if (state.status === 'gameover') return state;

  const { snake, grid, food, score } = state;
  const head = snake.segments[0];

  // Move head
  let newHead: { x: number; y: number };
  switch (snake.direction) {
    case 'UP':    newHead = { x: head.x, y: head.y - 1 }; break;
    case 'DOWN':  newHead = { x: head.x, y: head.y + 1 }; break;
    case 'LEFT':  newHead = { x: head.x - 1, y: head.y }; break;
    case 'RIGHT': newHead = { x: head.x + 1, y: head.y }; break;
  }

  // Wall collision
  if (newHead.x < 0 || newHead.x >= grid.width || newHead.y < 0 || newHead.y >= grid.height) {
    return { ...state, status: 'gameover', reason: 'hit wall' };
  }

  // Self collision (exclude tail which moves away)
  const newSegments = [newHead, ...snake.segments];
  const ateFood = newHead.x === food.position.x && newHead.y === food.position.y;
  if (!ateFood) newSegments.pop();

  const selfCollision = newSegments.slice(1).some(s => s.x === newHead.x && s.y === newHead.y);
  if (selfCollision) {
    return { ...state, status: 'gameover', reason: 'hit self' };
  }

  const newScore = ateFood ? score + 10 : score;
  const newFood = ateFood
    ? { position: { x: Math.floor(Math.random() * grid.width), y: Math.floor(Math.random() * grid.height) } }
    : food;

  return {
    status: 'playing',
    grid,
    snake: { segments: newSegments, direction: snake.direction },
    food: newFood,
    score: newScore,
  };
}
