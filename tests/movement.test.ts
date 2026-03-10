import { describe, expect, test } from "bun:test";
import {
  checkSelfCollision,
  checkWallCollision,
  type GameState,
  initGame,
  moveSnake,
  type Point,
} from "../src/game";

describe("moveSnake", () => {
  test("moves head right", () => {
    const state: GameState = initGame(); // direction 'right', head at (10,10)
    moveSnake(state);
    expect(state.snake[0]).toEqual({ x: 11, y: 10 });
  });

  test("moves head left", () => {
    const state: GameState = initGame();
    state.direction = "left";
    moveSnake(state);
    expect(state.snake[0]).toEqual({ x: 9, y: 10 });
  });

  test("moves head up", () => {
    const state: GameState = initGame();
    state.direction = "up";
    moveSnake(state);
    expect(state.snake[0]).toEqual({ x: 10, y: 9 });
  });

  test("moves head down", () => {
    const state: GameState = initGame();
    state.direction = "down";
    moveSnake(state);
    expect(state.snake[0]).toEqual({ x: 10, y: 11 });
  });

  test("removes tail on normal move", () => {
    const state: GameState = initGame(); // snake length 3
    const oldTail: Point = { ...state.snake[state.snake.length - 1] };
    moveSnake(state);
    expect(state.snake).toHaveLength(3);
    expect(state.snake).not.toContainEqual(oldTail);
  });

  test("keeps tail when shouldGrow is true", () => {
    const state: GameState = initGame();
    state.shouldGrow = true;
    moveSnake(state);
    expect(state.snake).toHaveLength(4);
  });

  test("resets shouldGrow to false after growing", () => {
    const state: GameState = initGame();
    state.shouldGrow = true;
    moveSnake(state);
    expect(state.shouldGrow).toBe(false);
  });
});

describe("checkWallCollision", () => {
  const grid = { width: 20, height: 20 };

  test("returns false for in-bounds head", () => {
    expect(checkWallCollision({ x: 5, y: 5 }, grid)).toBe(false);
  });

  test("returns true when x < 0", () => {
    expect(checkWallCollision({ x: -1, y: 5 }, grid)).toBe(true);
  });

  test("returns true when x >= width", () => {
    expect(checkWallCollision({ x: 20, y: 5 }, grid)).toBe(true);
  });

  test("returns true when y < 0", () => {
    expect(checkWallCollision({ x: 5, y: -1 }, grid)).toBe(true);
  });

  test("returns true when y >= height", () => {
    expect(checkWallCollision({ x: 5, y: 20 }, grid)).toBe(true);
  });
});

describe("checkSelfCollision", () => {
  test("returns false for straight snake", () => {
    const snake: Point[] = [
      { x: 5, y: 5 },
      { x: 4, y: 5 },
      { x: 3, y: 5 },
    ];
    expect(checkSelfCollision(snake)).toBe(false);
  });

  test("returns false for L-shaped snake with no overlap", () => {
    const snake: Point[] = [
      { x: 5, y: 4 },
      { x: 5, y: 5 },
      { x: 4, y: 5 },
    ];
    expect(checkSelfCollision(snake)).toBe(false);
  });

  test("returns true when head overlaps body segment", () => {
    const snake: Point[] = [
      { x: 5, y: 5 },
      { x: 6, y: 5 },
      { x: 6, y: 6 },
      { x: 5, y: 6 },
      { x: 5, y: 5 },
    ];
    expect(checkSelfCollision(snake)).toBe(true);
  });
});
