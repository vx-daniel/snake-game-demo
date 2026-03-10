import { describe, expect, test } from "bun:test";
import {
  checkEating,
  type GameState,
  GRID_HEIGHT,
  GRID_WIDTH,
  initGame,
  moveSnake,
  type Point,
  spawnFood,
} from "../src/game";

// Helper: build a snake that fills all cells of a WxH grid except the given exclusion
function fillGrid(width: number, height: number, exclude?: Point): Point[] {
  const cells: Point[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!exclude || x !== exclude.x || y !== exclude.y) {
        cells.push({ x, y });
      }
    }
  }
  return cells;
}

describe("spawnFood", () => {
  test("returns a point within grid bounds", () => {
    const { snake } = {
      snake: [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 },
      ],
    };
    const grid = { width: GRID_WIDTH, height: GRID_HEIGHT };
    const result = spawnFood(snake, grid);
    expect(result).not.toBeNull();
    expect(result?.x).toBeGreaterThanOrEqual(0);
    expect(result?.x).toBeLessThan(GRID_WIDTH);
    expect(result?.y).toBeGreaterThanOrEqual(0);
    expect(result?.y).toBeLessThan(GRID_HEIGHT);
  });

  test("returns a point not occupied by the snake", () => {
    // Build a snake occupying 10 cells
    const snake: Point[] = Array.from({ length: 10 }, (_, i) => ({
      x: i,
      y: 0,
    }));
    const grid = { width: GRID_WIDTH, height: GRID_HEIGHT };
    const snakeSet = new Set(snake.map((p) => `${p.x},${p.y}`));
    // Stress test — call 50 times
    for (let i = 0; i < 50; i++) {
      const result = spawnFood(snake, grid);
      expect(result).not.toBeNull();
      expect(snakeSet.has(`${result?.x},${result?.y}`)).toBe(false);
    }
  });

  test("returns the only empty cell on a nearly-full 3×3 grid", () => {
    const grid = { width: 3, height: 3 };
    // Fill all cells except (2, 2)
    const snake = fillGrid(3, 3, { x: 2, y: 2 });
    expect(snake).toHaveLength(8); // 9 - 1 = 8
    const result = spawnFood(snake, grid);
    expect(result).toEqual({ x: 2, y: 2 });
  });

  test("returns null when grid is completely full", () => {
    const grid = { width: 3, height: 3 };
    const snake = fillGrid(3, 3); // all 9 cells occupied
    expect(snake).toHaveLength(9);
    const result = spawnFood(snake, grid);
    expect(result).toBeNull();
  });
});

describe("checkEating", () => {
  test("returns false when head is not on food", () => {
    const state: GameState = initGame(); // head at (10,10), food at (15,15)
    const grid = { width: GRID_WIDTH, height: GRID_HEIGHT };
    const before = { score: state.score, shouldGrow: state.shouldGrow };
    const result = checkEating(state, grid);
    expect(result).toBe(false);
    expect(state.score).toBe(before.score);
    expect(state.shouldGrow).toBe(before.shouldGrow);
  });

  test("returns true when head is on food", () => {
    const state: GameState = initGame();
    state.food = { ...state.snake[0] }; // place food on head
    const grid = { width: GRID_WIDTH, height: GRID_HEIGHT };
    expect(checkEating(state, grid)).toBe(true);
  });

  test("increments score by 10", () => {
    const state: GameState = initGame();
    state.food = { ...state.snake[0] };
    const grid = { width: GRID_WIDTH, height: GRID_HEIGHT };
    checkEating(state, grid);
    expect(state.score).toBe(10);
  });

  test("sets shouldGrow to true", () => {
    const state: GameState = initGame();
    state.food = { ...state.snake[0] };
    const grid = { width: GRID_WIDTH, height: GRID_HEIGHT };
    checkEating(state, grid);
    expect(state.shouldGrow).toBe(true);
  });

  test("spawns new food not on the snake", () => {
    const state: GameState = initGame();
    state.food = { ...state.snake[0] };
    const grid = { width: GRID_WIDTH, height: GRID_HEIGHT };
    checkEating(state, grid);
    const snakeSet = new Set(state.snake.map((p) => `${p.x},${p.y}`));
    expect(snakeSet.has(`${state.food.x},${state.food.y}`)).toBe(false);
  });

  test("snake grows by one segment on next move after eating", () => {
    const state: GameState = initGame(); // snake length 3
    state.food = { ...state.snake[0] };
    const grid = { width: GRID_WIDTH, height: GRID_HEIGHT };
    checkEating(state, grid); // sets shouldGrow = true
    const lengthBefore = state.snake.length;
    moveSnake(state);
    expect(state.snake).toHaveLength(lengthBefore + 1);
  });

  test("accumulates score across multiple eatings", () => {
    const state: GameState = initGame();
    const grid = { width: GRID_WIDTH, height: GRID_HEIGHT };
    // First eating
    state.food = { ...state.snake[0] };
    checkEating(state, grid);
    // Move to reset shouldGrow
    moveSnake(state);
    // Second eating — place food on new head
    state.food = { ...state.snake[0] };
    checkEating(state, grid);
    expect(state.score).toBe(20);
  });

  test("preserves food position when grid is full (win condition)", () => {
    // 3×3 grid; snake fills all 9 cells with head at the food position
    const foodPos: Point = { x: 2, y: 2 };
    // Build 9-segment snake: head at foodPos, body fills remaining 8 cells
    const snake: Point[] = [{ ...foodPos }, ...fillGrid(3, 3, foodPos)];
    expect(snake).toHaveLength(9); // covers every cell in the 3×3 grid
    const state: GameState = {
      snake,
      direction: "right",
      food: { ...foodPos },
      score: 0,
      lives: 3,
      gameOver: false,
      shouldGrow: false,
    };
    const grid = { width: 3, height: 3 };
    const result = checkEating(state, grid);
    expect(result).toBe(true);
    // spawnFood returns null (grid full), so state.food stays at eaten position
    expect(state.food).toEqual(foodPos);
  });
});
