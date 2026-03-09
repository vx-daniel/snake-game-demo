import { describe, expect, test } from "bun:test";
import { CELL_SIZE, DIR_RIGHT, GRID_SIZE, initGame, resetSnake } from "../src/public/game.js";

describe("game constants", () => {
  test("GRID_SIZE is 20", () => {
    expect(GRID_SIZE).toBe(20);
  });

  test("CELL_SIZE is 20", () => {
    expect(CELL_SIZE).toBe(20);
  });

  test("grid dimensions match canvas (400x400)", () => {
    expect(GRID_SIZE * CELL_SIZE).toBe(400);
  });
});

describe("resetSnake", () => {
  test("returns snake with 3 segments", () => {
    const { snake } = resetSnake();
    expect(snake).toHaveLength(3);
  });

  test("snake head is at center of grid", () => {
    const { snake } = resetSnake();
    expect(snake[0]).toEqual({ x: 10, y: 10 });
  });

  test("segments are contiguous moving left from head", () => {
    const { snake } = resetSnake();
    expect(snake[0]).toEqual({ x: 10, y: 10 });
    expect(snake[1]).toEqual({ x: 9, y: 10 });
    expect(snake[2]).toEqual({ x: 8, y: 10 });
  });

  test("direction is right ({x:1, y:0})", () => {
    const { direction } = resetSnake();
    expect(direction).toEqual({ x: 1, y: 0 });
  });

  test("calling twice returns identical state", () => {
    const a = resetSnake();
    const b = resetSnake();
    expect(a).toEqual(b);
  });

  test("each call returns fresh objects (no shared references)", () => {
    const a = resetSnake();
    const b = resetSnake();
    expect(a.snake).not.toBe(b.snake);
    expect(a.direction).not.toBe(b.direction);
  });
});

describe("initGame", () => {
  test("returns object with all required state keys", () => {
    const state = initGame();
    expect(state).toHaveProperty("snake");
    expect(state).toHaveProperty("direction");
    expect(state).toHaveProperty("food");
    expect(state).toHaveProperty("score");
    expect(state).toHaveProperty("lives");
    expect(state).toHaveProperty("gameOver");
  });

  test("score starts at 0", () => {
    expect(initGame().score).toBe(0);
  });

  test("lives starts at 3", () => {
    expect(initGame().lives).toBe(3);
  });

  test("gameOver starts as false", () => {
    expect(initGame().gameOver).toBe(false);
  });

  test("snake matches resetSnake output", () => {
    const game = initGame();
    const reset = resetSnake();
    expect(game.snake).toEqual(reset.snake);
    expect(game.direction).toEqual(reset.direction);
  });

  test("snake segments have numeric x and y properties", () => {
    const { snake } = initGame();
    expect(Array.isArray(snake)).toBe(true);
    for (const segment of snake) {
      expect(typeof segment.x).toBe("number");
      expect(typeof segment.y).toBe("number");
    }
  });

  test("food is a valid grid coordinate", () => {
    const { food } = initGame();
    expect(typeof food.x).toBe("number");
    expect(typeof food.y).toBe("number");
    expect(food.x).toBeGreaterThanOrEqual(0);
    expect(food.x).toBeLessThan(GRID_SIZE);
    expect(food.y).toBeGreaterThanOrEqual(0);
    expect(food.y).toBeLessThan(GRID_SIZE);
  });

  test("food is not on the snake", () => {
    const { food, snake } = initGame();
    const onSnake = snake.some((seg) => seg.x === food.x && seg.y === food.y);
    expect(onSnake).toBe(false);
  });
});
