/**
 * Snake movement and collision detection.
 * All functions are pure — no imports, no side effects.
 */

/**
 * Advance the snake one cell in the current direction.
 * If the new head lands on food, the tail is preserved (snake grows).
 * Otherwise, the tail is removed (length unchanged).
 *
 * @param {object} state - Game state with snake, direction, food, etc.
 * @returns {object} New state with updated snake array.
 */
export function moveSnake(state) {
  const { snake, direction, food } = state
  const head = snake[0]
  const newHead = { x: head.x + direction.x, y: head.y + direction.y }
  const ateFood = newHead.x === food.x && newHead.y === food.y
  const newSnake = ateFood
    ? [newHead, ...snake]
    : [newHead, ...snake.slice(0, snake.length - 1)]
  return { ...state, snake: newSnake }
}

/**
 * Return true if head is outside the grid boundaries.
 *
 * @param {{ x: number, y: number }} head - Head position.
 * @param {number} gridSize - Size of the grid (width and height).
 * @returns {boolean}
 */
export function checkWallCollision(head, gridSize) {
  return head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize
}

/**
 * Return true if the head overlaps any body segment.
 *
 * @param {Array<{ x: number, y: number }>} snake - Snake segments; index 0 is the head.
 * @returns {boolean}
 */
export function checkSelfCollision(snake) {
  const [head, ...body] = snake
  return body.some((seg) => seg.x === head.x && seg.y === head.y)
}
