import { describe, expect, test } from "bun:test";
import { checkSelfCollision, checkWallCollision, moveSnake } from "../src/public/movement.js";

describe("moveSnake", () => {
  test("moves head one cell right", () => {
    const state = {
      snake: [
        { x: 5, y: 5 },
        { x: 4, y: 5 },
        { x: 3, y: 5 },
      ],
      direction: { x: 1, y: 0 },
      food: { x: 15, y: 10 },
      score: 0,
      lives: 3,
      gameOver: false,
    };
    const next = moveSnake(state);
    expect(next.snake[0]).toEqual({ x: 6, y: 5 });
  });

  test("moves head one cell left", () => {
    const state = {
      snake: [
        { x: 5, y: 5 },
        { x: 6, y: 5 },
        { x: 7, y: 5 },
      ],
      direction: { x: -1, y: 0 },
      food: { x: 15, y: 10 },
      score: 0,
      lives: 3,
      gameOver: false,
    };
    const next = moveSnake(state);
    expect(next.snake[0]).toEqual({ x: 4, y: 5 });
  });

  test("moves head one cell up", () => {
    const state = {
      snake: [
        { x: 5, y: 5 },
        { x: 5, y: 6 },
        { x: 5, y: 7 },
      ],
      direction: { x: 0, y: -1 },
      food: { x: 15, y: 10 },
      score: 0,
      lives: 3,
      gameOver: false,
    };
    const next = moveSnake(state);
    expect(next.snake[0]).toEqual({ x: 5, y: 4 });
  });

  test("moves head one cell down", () => {
    const state = {
      snake: [
        { x: 5, y: 5 },
        { x: 5, y: 4 },
        { x: 5, y: 3 },
      ],
      direction: { x: 0, y: 1 },
      food: { x: 15, y: 10 },
      score: 0,
      lives: 3,
      gameOver: false,
    };
    const next = moveSnake(state);
    expect(next.snake[0]).toEqual({ x: 5, y: 6 });
  });

  test("removes tail segment on normal move (length unchanged)", () => {
    const state = {
      snake: [
        { x: 5, y: 5 },
        { x: 4, y: 5 },
        { x: 3, y: 5 },
      ],
      direction: { x: 1, y: 0 },
      food: { x: 15, y: 10 },
      score: 0,
      lives: 3,
      gameOver: false,
    };
    const next = moveSnake(state);
    expect(next.snake).toHaveLength(3);
    expect(next.snake).toEqual([
      { x: 6, y: 5 },
      { x: 5, y: 5 },
      { x: 4, y: 5 },
    ]);
  });

  test("keeps tail when head lands on food (snake grows)", () => {
    const state = {
      snake: [
        { x: 5, y: 5 },
        { x: 4, y: 5 },
        { x: 3, y: 5 },
      ],
      direction: { x: 1, y: 0 },
      food: { x: 6, y: 5 },
      score: 0,
      lives: 3,
      gameOver: false,
    };
    const next = moveSnake(state);
    expect(next.snake).toHaveLength(4);
    expect(next.snake).toEqual([
      { x: 6, y: 5 },
      { x: 5, y: 5 },
      { x: 4, y: 5 },
      { x: 3, y: 5 },
    ]);
  });
});

describe("checkWallCollision", () => {
  const gridSize = 20;

  test("returns true when head x < 0", () => {
    expect(checkWallCollision({ x: -1, y: 5 }, gridSize)).toBe(true);
  });

  test("returns true when head x >= gridSize", () => {
    expect(checkWallCollision({ x: 20, y: 5 }, gridSize)).toBe(true);
  });

  test("returns true when head y < 0", () => {
    expect(checkWallCollision({ x: 5, y: -1 }, gridSize)).toBe(true);
  });

  test("returns true when head y >= gridSize", () => {
    expect(checkWallCollision({ x: 5, y: 20 }, gridSize)).toBe(true);
  });

  test("returns false when head is inside the grid", () => {
    expect(checkWallCollision({ x: 10, y: 10 }, gridSize)).toBe(false);
  });

  test("returns false at boundary edges (0 and gridSize-1)", () => {
    expect(checkWallCollision({ x: 0, y: 0 }, gridSize)).toBe(false);
    expect(checkWallCollision({ x: 19, y: 19 }, gridSize)).toBe(false);
    expect(checkWallCollision({ x: 0, y: 19 }, gridSize)).toBe(false);
    expect(checkWallCollision({ x: 19, y: 0 }, gridSize)).toBe(false);
  });
});

describe("checkSelfCollision", () => {
  test("returns false when no overlap", () => {
    const snake = [
      { x: 5, y: 5 },
      { x: 4, y: 5 },
      { x: 3, y: 5 },
    ];
    expect(checkSelfCollision(snake)).toBe(false);
  });

  test("returns true when head overlaps second segment", () => {
    const snake = [
      { x: 4, y: 5 },
      { x: 4, y: 5 },
      { x: 3, y: 5 },
    ];
    expect(checkSelfCollision(snake)).toBe(true);
  });

  test("returns true when head overlaps last segment", () => {
    const snake = [
      { x: 3, y: 5 },
      { x: 4, y: 5 },
      { x: 5, y: 5 },
      { x: 3, y: 5 },
    ];
    expect(checkSelfCollision(snake)).toBe(true);
  });

  test("returns false for single-segment snake", () => {
    const snake = [{ x: 5, y: 5 }];
    expect(checkSelfCollision(snake)).toBe(false);
  });
});
