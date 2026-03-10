import type { Direction } from "./game";
import { CELL_SIZE, GRID_HEIGHT, GRID_WIDTH, initGame } from "./game";
import { TICK_INTERVAL_MS, tick } from "./game-loop";
import { enqueueDirection, keyToDirection } from "./input";
import { render } from "./render";

const canvas = document.getElementById("game-canvas") as HTMLCanvasElement;
const ctxRaw = canvas.getContext("2d");
if (!ctxRaw) throw new Error("Canvas 2d context unavailable");
const ctx: CanvasRenderingContext2D = ctxRaw;
const scoreElRaw = document.getElementById("score-display");
if (!scoreElRaw) throw new Error("Missing #score-display element");
const scoreEl: HTMLElement = scoreElRaw;
const livesElRaw = document.getElementById("lives-display");
if (!livesElRaw) throw new Error("Missing #lives-display element");
const livesEl: HTMLElement = livesElRaw;

// Ensure canvas dimensions match grid
canvas.width = GRID_WIDTH * CELL_SIZE;
canvas.height = GRID_HEIGHT * CELL_SIZE;

let state = initGame();
let inputQueue: Direction[] = [];
let accumulated = 0;
let lastTime = 0;

const MAX_TICKS_PER_FRAME = 3;

function restart(): void {
  state = initGame();
  inputQueue = [];
  accumulated = 0;
  render(ctx, state);
  updateHud();
  requestAnimationFrame((timestamp: number) => {
    lastTime = timestamp;
    loop(timestamp);
  });
}

document.addEventListener("keydown", (e: KeyboardEvent) => {
  if (state.gameOver && e.key === "Enter") {
    restart();
    return;
  }
  const dir = keyToDirection(e.key);
  if (dir) {
    // enqueueDirection(queue, currentDir, newDir) — currentDir is the
    // fallback reference when queue is empty; the function internally
    // checks against the last queued direction.
    inputQueue = enqueueDirection(inputQueue, state.direction, dir);
    e.preventDefault();
  }
});

canvas.addEventListener("click", () => {
  if (state.gameOver) {
    restart();
  }
});

function updateHud(): void {
  scoreEl.textContent = `Score: ${state.score}`;
  livesEl.textContent = `Lives: ${state.lives}`;
}

function loop(timestamp: number): void {
  const delta = timestamp - lastTime;
  lastTime = timestamp;
  accumulated += delta;

  let ticks = 0;
  while (accumulated >= TICK_INTERVAL_MS && ticks < MAX_TICKS_PER_FRAME) {
    inputQueue = tick(state, inputQueue);
    accumulated -= TICK_INTERVAL_MS;
    ticks++;
  }

  // Clamp leftover to prevent accumulation from tab-away
  if (ticks >= MAX_TICKS_PER_FRAME) {
    accumulated = 0;
  }

  render(ctx, state);
  updateHud();

  if (!state.gameOver) {
    requestAnimationFrame(loop);
  }
}

// Start game loop on page load
requestAnimationFrame((timestamp: number) => {
  lastTime = timestamp;
  loop(timestamp);
});
