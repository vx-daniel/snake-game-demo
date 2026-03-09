import { describe, expect, test } from "bun:test";
import { GRID_SIZE, handleEating, initGame, spawnFood } from "../src/public/game.js";

describe("spawnFood", () => {
  test("returns an object with x and y properties", () => {
    const snake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ];
    const food = spawnFood(snake, GRID_SIZE);
    expect(food).toHaveProperty("x");
    expect(food).toHaveProperty("y");
  });

  test("x and y are integers within grid bounds [0, gridSize)", () => {
    const snake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ];
    for (let i = 0; i < 20; i++) {
      const food = spawnFood(snake, GRID_SIZE);
      expect(typeof food.x).toBe("number");
      expect(typeof food.y).toBe("number");
      expect(Number.isInteger(food.x)).toBe(true);
      expect(Number.isInteger(food.y)).toBe(true);
      expect(food.x).toBeGreaterThanOrEqual(0);
      expect(food.x).toBeLessThan(GRID_SIZE);
      expect(food.y).toBeGreaterThanOrEqual(0);
      expect(food.y).toBeLessThan(GRID_SIZE);
    }
  });

  test("returned position is not occupied by any snake segment", () => {
    const snake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ];
    for (let i = 0; i < 50; i++) {
      const food = spawnFood(snake, GRID_SIZE);
      const onSnake = snake.some((seg) => seg.x === food.x && seg.y === food.y);
      expect(onSnake).toBe(false);
    }
  });

  test("works when snake occupies most of the grid (finds the one empty cell)", () => {
    // Fill a 3x3 grid with a snake leaving only (2,2) empty
    const snake: { x: number; y: number }[] = [];
    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 3; x++) {
        if (!(x === 2 && y === 2)) {
          snake.push({ x, y });
        }
      }
    }
    // gridSize=3: 9 cells total, 8 occupied, only {x:2, y:2} free
    const food = spawnFood(snake, 3);
    expect(food).toEqual({ x: 2, y: 2 });
  });

  test("multiple calls can return different positions (randomness)", () => {
    const snake = [{ x: 10, y: 10 }];
    const results = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const food = spawnFood(snake, GRID_SIZE);
      results.add(`${food.x},${food.y}`);
    }
    // With 399 free cells and 100 attempts, we should see more than 1 unique position
    expect(results.size).toBeGreaterThan(1);
  });
});

describe("handleEating", () => {
  const baseState = {
    snake: [
      { x: 5, y: 5 },
      { x: 4, y: 5 },
      { x: 3, y: 5 },
    ],
    direction: { x: 1, y: 0 },
    food: { x: 10, y: 10 },
    score: 0,
    lives: 3,
    gameOver: false,
  };

  test("returns { state, ate: false } when head is NOT on food", () => {
    const result = handleEating(baseState, GRID_SIZE);
    expect(result).toHaveProperty("state");
    expect(result).toHaveProperty("ate");
    expect(result.ate).toBe(false);
  });

  test("returns { state, ate: true } when head IS on food", () => {
    const eatingState = {
      ...baseState,
      snake: [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 },
      ],
      food: { x: 10, y: 10 },
    };
    const result = handleEating(eatingState, GRID_SIZE);
    expect(result.ate).toBe(true);
  });

  test("score increments by 10 when eating", () => {
    const eatingState = {
      ...baseState,
      snake: [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 },
      ],
      food: { x: 10, y: 10 },
      score: 20,
    };
    const result = handleEating(eatingState, GRID_SIZE);
    expect(result.state.score).toBe(30);
  });

  test("new food is spawned at a valid position after eating", () => {
    const eatingState = {
      ...baseState,
      snake: [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 },
      ],
      food: { x: 10, y: 10 },
    };
    const result = handleEating(eatingState, GRID_SIZE);
    expect(result.state.food.x).toBeGreaterThanOrEqual(0);
    expect(result.state.food.x).toBeLessThan(GRID_SIZE);
    expect(result.state.food.y).toBeGreaterThanOrEqual(0);
    expect(result.state.food.y).toBeLessThan(GRID_SIZE);
  });

  test("new food is not on the snake", () => {
    const eatingState = {
      ...baseState,
      snake: [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 },
      ],
      food: { x: 10, y: 10 },
    };
    const result = handleEating(eatingState, GRID_SIZE);
    const onSnake = eatingState.snake.some(
      (seg) => seg.x === result.state.food.x && seg.y === result.state.food.y,
    );
    expect(onSnake).toBe(false);
  });

  test("state is returned unchanged (same reference) when not eating", () => {
    const result = handleEating(baseState, GRID_SIZE);
    expect(result.state).toBe(baseState);
  });
});

describe("initGame uses spawnFood", () => {
  test("food position is within grid bounds", () => {
    const { food } = initGame();
    expect(food.x).toBeGreaterThanOrEqual(0);
    expect(food.x).toBeLessThan(GRID_SIZE);
    expect(food.y).toBeGreaterThanOrEqual(0);
    expect(food.y).toBeLessThan(GRID_SIZE);
  });

  test("food position is not on the snake", () => {
    const { food, snake } = initGame();
    const onSnake = snake.some((seg) => seg.x === food.x && seg.y === food.y);
    expect(onSnake).toBe(false);
  });
});
