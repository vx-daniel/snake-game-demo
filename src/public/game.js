// Grid constants
export const GRID_SIZE = 20  // cells per axis
export const CELL_SIZE = 20  // pixels per cell (20 * 20 = 400px canvas)

// Direction vectors
export const DIR_UP    = Object.freeze({ x:  0, y: -1 })
export const DIR_DOWN  = Object.freeze({ x:  0, y:  1 })
export const DIR_LEFT  = Object.freeze({ x: -1, y:  0 })
export const DIR_RIGHT = Object.freeze({ x:  1, y:  0 })

/**
 * Reset the snake to its starting position and direction.
 * Returns a fresh { snake, direction } object each call — no shared references.
 * Snake starts with 3 segments at grid center, head-first, moving right.
 */
export function resetSnake() {
  return {
    snake: [
      { x: 10, y: 10 },  // head
      { x:  9, y: 10 },
      { x:  8, y: 10 },  // tail
    ],
    direction: { x: 1, y: 0 },
  }
}

/**
 * Create a fresh game state with 3 lives, score 0, and the snake reset.
 * Food starts at a fixed position not overlapping the snake.
 */
export function initGame() {
  return {
    ...resetSnake(),
    food:     { x: 15, y: 10 },
    score:    0,
    lives:    3,
    gameOver: false,
  }
}
