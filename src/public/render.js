import { GRID_SIZE, CELL_SIZE } from "./game.js"

const CANVAS_SIZE = GRID_SIZE * CELL_SIZE  // 400

const COLOR_BG    = "#1a1a2e"
const COLOR_GRID  = "#2a2a3e"
const COLOR_SNAKE = "#00ff41"
const COLOR_HEAD  = "#00cc33"
const COLOR_FOOD  = "#ff0040"

function drawBackground(ctx) {
  ctx.fillStyle = COLOR_BG
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)
}

function drawGrid(ctx) {
  ctx.strokeStyle = COLOR_GRID
  ctx.lineWidth = 0.5
  ctx.beginPath()
  for (let i = 1; i < GRID_SIZE; i++) {
    const pos = i * CELL_SIZE
    // Vertical line
    ctx.moveTo(pos, 0)
    ctx.lineTo(pos, CANVAS_SIZE)
    // Horizontal line
    ctx.moveTo(0, pos)
    ctx.lineTo(CANVAS_SIZE, pos)
  }
  ctx.stroke()
}

function drawFood(ctx, food) {
  ctx.fillStyle = COLOR_FOOD
  ctx.fillRect(food.x * CELL_SIZE, food.y * CELL_SIZE, CELL_SIZE, CELL_SIZE)
}

function drawSnake(ctx, snake) {
  // Body segments first (indices 1+)
  ctx.fillStyle = COLOR_SNAKE
  for (let i = 1; i < snake.length; i++) {
    ctx.fillRect(snake[i].x * CELL_SIZE, snake[i].y * CELL_SIZE, CELL_SIZE, CELL_SIZE)
  }
  // Head last (on top)
  ctx.fillStyle = COLOR_HEAD
  ctx.fillRect(snake[0].x * CELL_SIZE, snake[0].y * CELL_SIZE, CELL_SIZE, CELL_SIZE)
}

export function render(ctx, state) {
  drawBackground(ctx)
  drawGrid(ctx)
  drawFood(ctx, state.food)
  drawSnake(ctx, state.snake)
}
