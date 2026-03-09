import { GRID_SIZE, initGame, handleEating, handleDeath } from "./game.js"
import { changeDirection, drainInput, setupInput } from "./input.js"
import { moveSnake, checkWallCollision, checkSelfCollision } from "./movement.js"
import { render } from "./render.js"
import { updateHUD } from "./hud.js"

/** Ticks per second — adjusting this changes game speed */
export const TICK_RATE = 8

/** Milliseconds per tick (125ms at 8 ticks/sec) */
export const TICK_INTERVAL = 1000 / TICK_RATE

/**
 * Pure tick function — advances game state by one step.
 *
 * Pipeline:
 *   1. Return state unchanged if gameOver (no-op guard)
 *   2. Apply pending direction changes (validate each to prevent reversal)
 *   3. Move snake in the (possibly updated) direction
 *   4. Check wall and self collisions against post-move head
 *   5. If collision → handleDeath (decrement lives, reset snake)
 *   6. If no collision → handleEating (score + food if head on food)
 *
 * @param {object} state - Current game state
 * @param {Array<{x: number, y: number}>} pendingDirs - Direction changes queued since last tick
 * @param {number} gridSize - Grid size for boundary checking
 * @returns {object} New game state (same reference when gameOver)
 */
export function tick(state, pendingDirs, gridSize) {
  // Guard: no-op when game is over (loop keeps running for render/restart)
  if (state.gameOver) return state

  // Step 1: Apply all pending direction changes
  let direction = state.direction
  for (const dir of pendingDirs) {
    direction = changeDirection(direction, dir)
  }

  // Step 2: Move snake in the (possibly new) direction
  const movedState = moveSnake({ ...state, direction })

  // Step 3: Check collisions against the post-move head position.
  // For self-collision, exclude the new last segment from the check: the last element of
  // the moved snake is the position just freed by tail removal.  If the head lands exactly
  // on that position (e.g. a 3-segment snake making an L-turn back to its old neck), the
  // segment vacates just as the head arrives — analogous to classic tail-chasing behavior.
  // Real mid-body collisions (coiled snake) are still caught because those positions appear
  // before the last element in the moved snake array.
  const head = movedState.snake[0]
  const snakeForSelfCheck = movedState.snake.slice(0, -1)
  if (checkWallCollision(head, gridSize) || checkSelfCollision(snakeForSelfCheck)) {
    // Collision — decrement lives, reset snake; preserve score/food from pre-move state
    return handleDeath({ ...state, direction })
  }

  // Step 4: No collision — handle food (increments score and respawns food if head on food)
  return handleEating(movedState, gridSize).state
}

/**
 * Browser-only RAF loop — wires canvas, input, and game loop together.
 *
 * Uses delta time accumulation so game speed is decoupled from frame rate:
 *   - On 60fps: ~1 tick every 7-8 frames
 *   - On 30fps: same tick rate, fewer render frames between ticks
 *
 * The loop never stops — even when gameOver, render() keeps firing so
 * issue 010 can draw the game-over overlay within the same loop.
 *
 * @param {HTMLCanvasElement} canvas
 */
export function startLoop(canvas) {
  const ctx = canvas.getContext("2d")
  let state = initGame()

  setupInput(() => state.direction)

  const playAgainBtn = document.getElementById("play-again")

  // Restart: reset state, hide button, clear stale input
  function restart() {
    if (!state.gameOver) return
    state = initGame()
    drainInput()
    playAgainBtn.style.display = "none"
  }

  // Enter key restarts when game is over
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && state.gameOver) {
      restart()
    }
  })

  // Play Again button restarts
  playAgainBtn.addEventListener("click", restart)

  let lastTime = null
  let accumulator = 0

  function frame(timestamp) {
    if (lastTime === null) {
      // First frame: record start time, render initial state, don't tick
      lastTime = timestamp
    } else {
      // Cap delta at 1000ms to prevent catch-up burst after tab switch
      const delta = Math.min(timestamp - lastTime, 1000)
      lastTime = timestamp
      accumulator += delta

      // Process all accumulated ticks (usually 0 or 1; rarely 2 on slow frames)
      while (accumulator >= TICK_INTERVAL) {
        const pendingDirs = drainInput()
        state = tick(state, pendingDirs, GRID_SIZE)
        accumulator -= TICK_INTERVAL
      }
    }

    // Render once per frame after all ticks are processed
    render(ctx, state)
    updateHUD(state)

    if (state.gameOver) {
      playAgainBtn.style.display = "block"
    }

    // Always request next frame — loop never stops
    requestAnimationFrame(frame)
  }

  requestAnimationFrame(frame)
}
