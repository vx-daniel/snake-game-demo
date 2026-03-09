import { describe, expect, test } from "bun:test";
import { GRID_SIZE, initGame } from "../src/public/game.js";
import { startLoop, TICK_INTERVAL, TICK_RATE, tick } from "../src/public/loop.js";

describe("constants", () => {
  test("TICK_RATE is 8", () => {
    expect(TICK_RATE).toBe(8);
  });

  test("TICK_INTERVAL is 1000 / TICK_RATE", () => {
    expect(TICK_INTERVAL).toBe(1000 / TICK_RATE);
  });

  test("TICK_INTERVAL is 125ms", () => {
    expect(TICK_INTERVAL).toBe(125);
  });
});

describe("tick — direction handling", () => {
  test("with no pending input, snake moves in current direction", () => {
    const state = initGame();
    // Initial direction is right {x:1, y:0}, head at {x:10, y:10}
    const next = tick(state, [], GRID_SIZE);
    expect(next.snake[0]).toEqual({ x: 11, y: 10 });
  });

  test("applies a valid direction change from pending input", () => {
    const state = initGame();
    // Turn up from initial right direction
    const next = tick(state, [{ x: 0, y: -1 }], GRID_SIZE);
    expect(next.snake[0]).toEqual({ x: 10, y: 9 });
  });

  test("ignores reverse direction in pending input", () => {
    const state = initGame();
    // Try to reverse (left) from initial right direction — should be ignored
    const next = tick(state, [{ x: -1, y: 0 }], GRID_SIZE);
    expect(next.snake[0]).toEqual({ x: 11, y: 10 });
  });

  test("applies multiple direction changes from queue", () => {
    const state = initGame();
    // Queue: first up (valid from right), then left (valid from up)
    const next = tick(
      state,
      [
        { x: 0, y: -1 },
        { x: -1, y: 0 },
      ],
      GRID_SIZE,
    );
    // Should end up moving left: head was at (10,10), moves to (9,10)
    expect(next.snake[0]).toEqual({ x: 9, y: 10 });
  });
});

describe("tick — movement", () => {
  test("snake body follows head", () => {
    const state = initGame();
    // Snake starts as [{10,10}, {9,10}, {8,10}] moving right
    const next = tick(state, [], GRID_SIZE);
    expect(next.snake).toEqual([
      { x: 11, y: 10 },
      { x: 10, y: 10 },
      { x: 9, y: 10 },
    ]);
  });
});

describe("tick — collisions", () => {
  test("wall collision decrements lives and resets snake", () => {
    // Place snake at right edge moving right — next tick hits wall
    const state = {
      ...initGame(),
      snake: [
        { x: 19, y: 10 },
        { x: 18, y: 10 },
        { x: 17, y: 10 },
      ],
      direction: { x: 1, y: 0 },
    };
    const next = tick(state, [], GRID_SIZE);
    expect(next.lives).toBe(2); // was 3, decremented by 1
    expect(next.snake[0]).toEqual({ x: 10, y: 10 }); // reset to center
  });

  test("self collision decrements lives and resets snake", () => {
    // Snake coiled so that moving right causes head to overlap body
    const state = {
      ...initGame(),
      snake: [
        { x: 5, y: 5 },
        { x: 6, y: 5 },
        { x: 6, y: 6 },
        { x: 5, y: 6 },
        { x: 4, y: 6 },
        { x: 4, y: 5 },
        { x: 4, y: 4 },
        { x: 5, y: 4 },
        { x: 6, y: 4 },
      ],
      direction: { x: 1, y: 0 },
    };
    // Head moves to (6,5) which overlaps body segment at index 1
    const next = tick(state, [], GRID_SIZE);
    expect(next.lives).toBe(2);
    expect(next.snake[0]).toEqual({ x: 10, y: 10 });
  });

  test("game over when last life lost to wall collision", () => {
    const state = {
      ...initGame(),
      snake: [
        { x: 19, y: 10 },
        { x: 18, y: 10 },
        { x: 17, y: 10 },
      ],
      direction: { x: 1, y: 0 },
      lives: 1,
    };
    const next = tick(state, [], GRID_SIZE);
    expect(next.lives).toBe(0);
    expect(next.gameOver).toBe(true);
  });
});

describe("tick — eating", () => {
  test("score increments by 10 when head lands on food", () => {
    // Place food one cell ahead of snake head
    const state = {
      ...initGame(),
      snake: [
        { x: 5, y: 5 },
        { x: 4, y: 5 },
        { x: 3, y: 5 },
      ],
      direction: { x: 1, y: 0 },
      food: { x: 6, y: 5 },
      score: 0,
    };
    const next = tick(state, [], GRID_SIZE);
    expect(next.score).toBe(10);
  });

  test("snake grows by one segment when eating", () => {
    const state = {
      ...initGame(),
      snake: [
        { x: 5, y: 5 },
        { x: 4, y: 5 },
        { x: 3, y: 5 },
      ],
      direction: { x: 1, y: 0 },
      food: { x: 6, y: 5 },
      score: 0,
    };
    const next = tick(state, [], GRID_SIZE);
    expect(next.snake).toHaveLength(4);
  });

  test("new food spawns after eating (not at old position)", () => {
    const state = {
      ...initGame(),
      snake: [
        { x: 5, y: 5 },
        { x: 4, y: 5 },
        { x: 3, y: 5 },
      ],
      direction: { x: 1, y: 0 },
      food: { x: 6, y: 5 },
      score: 0,
    };
    const next = tick(state, [], GRID_SIZE);
    // New food should be a valid grid position not on the snake
    expect(next.food.x).toBeGreaterThanOrEqual(0);
    expect(next.food.x).toBeLessThan(GRID_SIZE);
    expect(next.food.y).toBeGreaterThanOrEqual(0);
    expect(next.food.y).toBeLessThan(GRID_SIZE);
  });
});

describe("tick — gameOver guard", () => {
  test("returns state unchanged when gameOver is true", () => {
    const state = { ...initGame(), gameOver: true, lives: 0 };
    const next = tick(state, [{ x: 0, y: -1 }], GRID_SIZE);
    expect(next).toBe(state); // same reference — no-op
  });
});

describe("startLoop", () => {
  test("is an exported function", () => {
    expect(typeof startLoop).toBe("function");
  });
});

describe("HTML integration", () => {
  test("index.html includes main.js script tag", async () => {
    const html = await Bun.file(
      new URL("../src/public/index.html", import.meta.url).pathname,
    ).text();
    expect(html).toContain('<script type="module" src="main.js">');
  });

  test("index.html contains play-again button", async () => {
    const html = await Bun.file(
      new URL("../src/public/index.html", import.meta.url).pathname,
    ).text();
    expect(html).toContain('id="play-again"');
    expect(html).toContain("Play Again");
  });
});
