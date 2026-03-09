export function formatScore(score) {
  return "Score: " + score
}

export function formatLives(lives) {
  return "\u2665".repeat(lives)
}

export function updateHUD(state) {
  document.getElementById("score-display").textContent = formatScore(state.score)
  document.getElementById("lives-display").textContent = formatLives(state.lives)
}
