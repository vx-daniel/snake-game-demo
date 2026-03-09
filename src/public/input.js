import { DIR_UP, DIR_DOWN, DIR_LEFT, DIR_RIGHT } from "./game.js"

/**
 * Validate and return the new direction.
 * Returns `newDir` if the turn is valid (not a direct reversal).
 * Returns `currentDir` if `newDir` would reverse the snake into itself.
 *
 * Reverse detection: two directions are opposites when their vectors sum to zero.
 *   e.g. DIR_RIGHT={x:1,y:0} + DIR_LEFT={x:-1,y:0} => {x:0,y:0}
 *
 * @param {{ x: number, y: number }} currentDir
 * @param {{ x: number, y: number }} newDir
 * @returns {{ x: number, y: number }}
 */
export function changeDirection(currentDir, newDir) {
  const isReverse =
    currentDir.x + newDir.x === 0 && currentDir.y + newDir.y === 0
  return isReverse ? currentDir : newDir
}

/**
 * Mapping from KeyboardEvent.key values to direction vectors.
 * Frozen to prevent accidental mutation.
 */
export const KEY_TO_DIR = Object.freeze({
  ArrowUp: DIR_UP,
  ArrowDown: DIR_DOWN,
  ArrowLeft: DIR_LEFT,
  ArrowRight: DIR_RIGHT,
})

/**
 * Module-level input queue.
 * Browser keyboard events push validated directions here;
 * the game loop drains this once per tick via `drainInput()`.
 */
export const inputQueue = []

/**
 * Remove and return all queued direction inputs.
 * The queue is empty after this call.
 *
 * @returns {Array<{ x: number, y: number }>}
 */
export function drainInput() {
  return inputQueue.splice(0)
}

/**
 * Register a keydown listener on `document` that maps arrow key presses
 * to validated direction changes and pushes them onto `inputQueue`.
 *
 * `getCurrentDir` is a callback that returns the snake's current direction
 * (or the last queued direction) so reversal checking is always up-to-date.
 *
 * Arrow keys have their default scroll behaviour suppressed via preventDefault.
 *
 * @param {() => { x: number, y: number }} getCurrentDir
 */
export function setupInput(getCurrentDir) {
  document.addEventListener("keydown", (e) => {
    const dir = KEY_TO_DIR[e.key]
    if (!dir) return
    e.preventDefault()
    const validated = changeDirection(getCurrentDir(), dir)
    inputQueue.push(validated)
  })
}
