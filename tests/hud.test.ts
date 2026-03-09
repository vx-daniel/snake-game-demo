import { describe, test, expect } from "bun:test"
import { formatScore, formatLives } from "../src/public/hud.js"

describe("formatScore", () => {
  test("formats zero score", () => {
    expect(formatScore(0)).toBe("Score: 0")
  })

  test("formats positive score", () => {
    expect(formatScore(50)).toBe("Score: 50")
  })

  test("formats large score", () => {
    expect(formatScore(1000)).toBe("Score: 1000")
  })
})

describe("formatLives", () => {
  test("formats 3 lives as three hearts", () => {
    expect(formatLives(3)).toBe("♥♥♥")
  })

  test("formats 2 lives as two hearts", () => {
    expect(formatLives(2)).toBe("♥♥")
  })

  test("formats 1 life as one heart", () => {
    expect(formatLives(1)).toBe("♥")
  })

  test("formats 0 lives as empty string", () => {
    expect(formatLives(0)).toBe("")
  })
})
