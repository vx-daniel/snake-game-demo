import { describe, expect, test } from "bun:test";
import {
  CELL_SIZE,
  GRID_HEIGHT,
  GRID_WIDTH,
  initGame,
  resetSnake,
} from "../src/game";

describe("grid constants", () => {
  test("GRID_WIDTH is 20", () => {
    expect(GRID_WIDTH).toBe(20);
  });

  test("GRID_HEIGHT is 20", () => {
    expect(GRID_HEIGHT).toBe(20);
  });

  test("CELL_SIZE is 20", () => {
    expect(CELL_SIZE).toBe(20);
  });
});

describe("resetSnake", () => {
  test("returns snake with exactly 3 segments", () => {
    const { snake } = resetSnake();
    expect(snake).toHaveLength(3);
  });

  test("each segment is a {x, y} object with numeric values", () => {
    const { snake } = resetSnake();
    for (const segment of snake) {
      expect(typeof segment.x).toBe("number");
      expect(typeof segment.y).toBe("number");
    }
  });

  test("head (index 0) is at (10, 10) — center of grid", () => {
    const { snake } = resetSnake();
    expect(snake[0]).toEqual({ x: 10, y: 10 });
  });

  test("direction is 'right'", () => {
    const { direction } = resetSnake();
    expect(direction).toBe("right");
  });

  test("body extends left from head: (9,10) and (8,10)", () => {
    const { snake } = resetSnake();
    expect(snake[1]).toEqual({ x: 9, y: 10 });
    expect(snake[2]).toEqual({ x: 8, y: 10 });
  });

  test("always returns same default position", () => {
    const first = resetSnake();
    const second = resetSnake();
    expect(first).toEqual(second);
  });
});

describe("initGame", () => {
  test("lives is 3", () => {
    expect(initGame().lives).toBe(3);
  });

  test("score is 0", () => {
    expect(initGame().score).toBe(0);
  });

  test("gameOver is false", () => {
    expect(initGame().gameOver).toBe(false);
  });

  test("shouldGrow is false", () => {
    expect(initGame().shouldGrow).toBe(false);
  });

  test("snake matches resetSnake().snake", () => {
    const state = initGame();
    const { snake } = resetSnake();
    expect(state.snake).toEqual(snake);
  });

  test("direction matches resetSnake().direction", () => {
    const state = initGame();
    const { direction } = resetSnake();
    expect(state.direction).toBe(direction);
  });

  test("food is { x: 15, y: 15 } — the fixed default position", () => {
    expect(initGame().food).toEqual({ x: 15, y: 15 });
  });

  test("has all required fields: snake, direction, food, score, lives, gameOver, shouldGrow", () => {
    const state = initGame();
    expect(state).toHaveProperty("snake");
    expect(state).toHaveProperty("direction");
    expect(state).toHaveProperty("food");
    expect(state).toHaveProperty("score");
    expect(state).toHaveProperty("lives");
    expect(state).toHaveProperty("gameOver");
    expect(state).toHaveProperty("shouldGrow");
  });
});
