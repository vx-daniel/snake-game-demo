import { type GameState, CELL_SIZE, GRID_WIDTH, GRID_HEIGHT } from './game';

export const COLOR_BG = '#1a1a1a';
export const COLOR_GRID = '#222222';
export const COLOR_HEAD = '#2d5016';
export const COLOR_BODY = '#7cb342';
export const COLOR_FOOD = '#ff0000';

export function render(ctx: CanvasRenderingContext2D, state: GameState): void {
  const canvasW = GRID_WIDTH * CELL_SIZE;
  const canvasH = GRID_HEIGHT * CELL_SIZE;

  // 1. Clear background
  ctx.fillStyle = COLOR_BG;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // 2. Draw grid lines
  ctx.strokeStyle = COLOR_GRID;
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  for (let x = 0; x <= GRID_WIDTH; x++) {
    ctx.moveTo(x * CELL_SIZE, 0);
    ctx.lineTo(x * CELL_SIZE, canvasH);
  }
  for (let y = 0; y <= GRID_HEIGHT; y++) {
    ctx.moveTo(0, y * CELL_SIZE);
    ctx.lineTo(canvasW, y * CELL_SIZE);
  }
  ctx.stroke();

  // 3. Draw food
  ctx.fillStyle = COLOR_FOOD;
  ctx.fillRect(
    state.food.x * CELL_SIZE,
    state.food.y * CELL_SIZE,
    CELL_SIZE,
    CELL_SIZE,
  );

  // 4. Draw snake body (indices 1+)
  ctx.fillStyle = COLOR_BODY;
  for (let i = 1; i < state.snake.length; i++) {
    ctx.fillRect(
      state.snake[i].x * CELL_SIZE,
      state.snake[i].y * CELL_SIZE,
      CELL_SIZE,
      CELL_SIZE,
    );
  }

  // 5. Draw snake head (index 0) — drawn last so it's always on top
  if (state.snake.length > 0) {
    ctx.fillStyle = COLOR_HEAD;
    ctx.fillRect(
      state.snake[0].x * CELL_SIZE,
      state.snake[0].y * CELL_SIZE,
      CELL_SIZE,
      CELL_SIZE,
    );
  }
}
