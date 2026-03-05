import { describe, expect, test } from "bun:test";
import { renderGame, type GameState } from "../src/renderer.ts";

describe("renderGame", () => {
  test("renders a 3x3 playing state with head and food", () => {
    const state: GameState = {
      status: "playing",
      grid: { width: 3, height: 3 },
      snake: { segments: [{ x: 1, y: 1 }], direction: "RIGHT" },
      food: { position: { x: 0, y: 0 } },
      score: 0,
    };

    const result = renderGame(state);
    const expected = [
      "+---+",
      "|*..|",
      "|.@.|",
      "|...|",
      "+---+",
      "Score: 0",
    ].join("\n");

    expect(result).toBe(expected);
  });

  test("renders snake with body segments", () => {
    // Snake: head at (2,1), body at (1,1), (0,1) — moving RIGHT
    const state: GameState = {
      status: "playing",
      grid: { width: 4, height: 3 },
      snake: {
        segments: [
          { x: 2, y: 1 },
          { x: 1, y: 1 },
          { x: 0, y: 1 },
        ],
        direction: "RIGHT",
      },
      food: { position: { x: 3, y: 0 } },
      score: 10,
    };

    const result = renderGame(state);
    const expected = [
      "+----+",
      "|...*|",
      "|##@.|",
      "|....|",
      "+----+",
      "Score: 10",
    ].join("\n");

    expect(result).toBe(expected);
  });

  test("renders border correctly", () => {
    const state: GameState = {
      status: "playing",
      grid: { width: 3, height: 3 },
      snake: { segments: [{ x: 1, y: 1 }], direction: "UP" },
      food: { position: { x: 0, y: 0 } },
      score: 0,
    };

    const lines = renderGame(state).split("\n");
    expect(lines[0]).toBe("+---+");
    expect(lines[4]).toBe("+---+");
    expect(lines[1]).toMatch(/^\|.*\|$/);
    expect(lines[2]).toMatch(/^\|.*\|$/);
    expect(lines[3]).toMatch(/^\|.*\|$/);
  });

  test("renders game over state", () => {
    const state: GameState = {
      status: "gameover",
      grid: { width: 3, height: 3 },
      snake: { segments: [{ x: 0, y: 0 }], direction: "LEFT" },
      food: { position: { x: 2, y: 2 } },
      score: 42,
      reason: "wall",
    };

    const result = renderGame(state);
    expect(result).toContain("GAME OVER \u2014 wall");
    expect(result).toContain("Final Score: 42");
    expect(result).not.toContain("Score: 42\n");
  });

  test("game over does not show food", () => {
    const state: GameState = {
      status: "gameover",
      grid: { width: 3, height: 3 },
      snake: { segments: [{ x: 1, y: 1 }], direction: "UP" },
      food: { position: { x: 0, y: 0 } },
      score: 0,
      reason: "self",
    };

    const lines = renderGame(state).split("\n");
    // Row 0 (y=0): food not shown in gameover
    expect(lines[1]).toBe("|...|");
  });
});
