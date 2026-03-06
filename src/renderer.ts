import type { GameState } from './game.ts';

export type { GameState };

export function renderGame(state: GameState): string {
  const { grid, snake, score } = state;
  const { width, height } = grid;

  // Build char grid
  const cells: string[][] = Array.from({ length: height }, () =>
    Array(width).fill('.'),
  );

  // Place food (only when playing)
  if (state.status === 'playing') {
    const { x, y } = state.food.position;
    if (x >= 0 && x < width && y >= 0 && y < height) {
      cells[y][x] = '*';
    }
  }

  // Place snake body then head (head overwrites body if overlapping)
  for (let i = snake.body.length - 1; i >= 0; i--) {
    const { x, y } = snake.body[i];
    if (x >= 0 && x < width && y >= 0 && y < height) {
      cells[y][x] = i === 0 ? '@' : '#';
    }
  }

  const topBorder = '+' + '-'.repeat(width) + '+';
  const lines: string[] = [topBorder];
  for (let row = 0; row < height; row++) {
    lines.push('|' + cells[row].join('') + '|');
  }
  lines.push(topBorder);

  if (state.status === 'gameover') {
    lines.push(`GAME OVER \u2014 ${state.reason}`);
    lines.push(`Final Score: ${score}`);
  } else {
    lines.push(`Score: ${score}`);
  }

  return lines.join('\n');
}
