import { CELL_SIZE, type GameState, GRID_HEIGHT, GRID_WIDTH } from "./game";

export function renderGameOver(
  ctx: CanvasRenderingContext2D,
  state: GameState,
): void {
  const canvasW = GRID_WIDTH * CELL_SIZE;
  const canvasH = GRID_HEIGHT * CELL_SIZE;

  ctx.save();

  // Semi-transparent dark overlay
  ctx.globalAlpha = 0.75;
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Reset alpha for text
  ctx.globalAlpha = 1;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // "GAME OVER" title
  ctx.font = 'bold 48px "Courier New", monospace';
  ctx.fillStyle = "#ffffff";
  ctx.fillText("GAME OVER", canvasW / 2, canvasH / 2 - 40);

  // Final score
  ctx.font = 'bold 24px "Courier New", monospace';
  ctx.fillStyle = "#4caf50";
  ctx.fillText(`Score: ${state.score}`, canvasW / 2, canvasH / 2 + 10);

  // Play again instruction
  ctx.font = '18px "Courier New", monospace';
  ctx.fillStyle = "#aaaaaa";
  ctx.fillText(
    "Press Enter or Click to Play Again",
    canvasW / 2,
    canvasH / 2 + 50,
  );

  ctx.restore();
}

export const COLOR_BG = "#1a1a1a";
export const COLOR_GRID = "#222222";
export const COLOR_HEAD = "#2d5016";
export const COLOR_BODY = "#7cb342";
export const COLOR_FOOD = "#ff0000";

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

  // 6. Game over overlay
  if (state.gameOver) {
    renderGameOver(ctx, state);
  }
}
