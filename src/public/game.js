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
 * Spawn food at a random empty cell not occupied by the snake.
 * Uses rejection sampling: picks a random {x, y} and retries if it lands on the snake.
 * Throws if the grid is completely full (shouldn't happen in normal gameplay).
 * @param {Array<{x: number, y: number}>} snake
 * @param {number} gridSize
 * @returns {{x: number, y: number}}
 */
export function spawnFood(snake, gridSize) {
  // Use a generous attempt limit: 100× the grid area gives P(failure) < e^-100 ≈ 0
  // even when only one empty cell remains. gridSize*gridSize would only give ~63%.
  const maxAttempts = gridSize * gridSize * 100
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const x = Math.floor(Math.random() * gridSize)
    const y = Math.floor(Math.random() * gridSize)
    const occupied = snake.some((seg) => seg.x === x && seg.y === y)
    if (!occupied) {
      return { x, y }
    }
  }
  throw new Error("spawnFood: grid is completely full, cannot place food")
}

/**
 * Check if the snake head is on food and handle eating.
 * Returns { state, ate: false } (same state reference) when no food is eaten.
 * Returns { state: newState, ate: true } when food is eaten — new state has
 * score incremented by 10 and new food spawned.
 * The `ate` flag signals the game loop to skip tail removal (snake grows).
 * @param {object} state - game state with snake, food, score, etc.
 * @param {number} gridSize
 * @returns {{ state: object, ate: boolean }}
 */
export function handleEating(state, gridSize) {
  const head = state.snake[0]
  if (head.x !== state.food.x || head.y !== state.food.y) {
    return { state, ate: false }
  }
  return {
    state: {
      ...state,
      score: state.score + 10,
      food:  spawnFood(state.snake, gridSize),
    },
    ate: true,
  }
}

/**
 * Create a fresh game state with 3 lives, score 0, and the snake reset.
 * Food is placed at a random valid position using spawnFood.
 */
export function initGame() {
  const { snake, direction } = resetSnake()
  return {
    snake,
    direction,
    food:     spawnFood(snake, GRID_SIZE),
    score:    0,
    lives:    3,
    gameOver: false,
  }
}

/**
 * Handle a death event: decrement lives, reset snake position and direction,
 * preserve score and food, and set gameOver when lives reach 0.
 * Pure function — does not mutate the input state.
 * @param {object} state - current game state
 * @returns {object} new game state after death
 */
export function handleDeath(state) {
  const lives = state.lives - 1
  const { snake, direction } = resetSnake()
  return {
    ...state,
    snake,
    direction,
    lives,
    gameOver: lives === 0,
  }
}
