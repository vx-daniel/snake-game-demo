import { describe, expect, test } from "bun:test";
import {
  CELL_SIZE,
  type GameState,
  GRID_HEIGHT,
  GRID_WIDTH,
  initGame,
} from "../src/game";
import {
  COLOR_BG,
  COLOR_BODY,
  COLOR_FOOD,
  COLOR_GRID,
  COLOR_HEAD,
  render,
} from "../src/render";

interface DrawCall {
  method: string;
  args: unknown[];
  fillStyle?: string;
  strokeStyle?: string;
}

function createMockCtx() {
  const calls: DrawCall[] = [];
  let currentFillStyle = "";
  let currentStrokeStyle = "";

  const ctx = {
    get fillStyle() {
      return currentFillStyle;
    },
    set fillStyle(v: string) {
      currentFillStyle = v;
    },
    get strokeStyle() {
      return currentStrokeStyle;
    },
    set strokeStyle(v: string) {
      currentStrokeStyle = v;
    },
    lineWidth: 0,
    fillRect(x: number, y: number, w: number, h: number) {
      calls.push({
        method: "fillRect",
        args: [x, y, w, h],
        fillStyle: currentFillStyle,
      });
    },
    beginPath() {
      calls.push({ method: "beginPath", args: [] });
    },
    moveTo(x: number, y: number) {
      calls.push({
        method: "moveTo",
        args: [x, y],
        strokeStyle: currentStrokeStyle,
      });
    },
    lineTo(x: number, y: number) {
      calls.push({
        method: "lineTo",
        args: [x, y],
        strokeStyle: currentStrokeStyle,
      });
    },
    stroke() {
      calls.push({
        method: "stroke",
        args: [],
        strokeStyle: currentStrokeStyle,
      });
    },
  } as unknown as CanvasRenderingContext2D;

  return { ctx, calls };
}

describe("background", () => {
  test("clears canvas with background color as first operation", () => {
    const { ctx, calls } = createMockCtx();
    const state: GameState = initGame();
    render(ctx, state);

    const firstFillRect = calls.find((c) => c.method === "fillRect");
    expect(firstFillRect).toBeDefined();
    expect(firstFillRect?.fillStyle).toBe(COLOR_BG);
    expect(firstFillRect?.args).toEqual([
      0,
      0,
      GRID_WIDTH * CELL_SIZE,
      GRID_HEIGHT * CELL_SIZE,
    ]);
  });
});

describe("grid lines", () => {
  test("draws grid lines with subtle color", () => {
    const { ctx, calls } = createMockCtx();
    const state: GameState = initGame();
    render(ctx, state);

    const strokeCalls = calls.filter((c) => c.method === "stroke");
    expect(strokeCalls.length).toBeGreaterThan(0);
    // Verify strokeStyle was set to COLOR_GRID at some point during grid drawing
    expect(strokeCalls.some((c) => c.strokeStyle === COLOR_GRID)).toBe(true);

    // Verify beginPath was called
    const beginPathCalls = calls.filter((c) => c.method === "beginPath");
    expect(beginPathCalls.length).toBeGreaterThan(0);
  });
});

describe("snake rendering", () => {
  test("draws head with distinct darker green color", () => {
    const { ctx, calls } = createMockCtx();
    const state: GameState = initGame();
    render(ctx, state);

    const head = state.snake[0];
    const headFillRects = calls.filter(
      (c) => c.method === "fillRect" && c.fillStyle === COLOR_HEAD,
    );
    expect(headFillRects.length).toBe(1);
    expect(headFillRects[0].args).toEqual([
      head.x * CELL_SIZE,
      head.y * CELL_SIZE,
      CELL_SIZE,
      CELL_SIZE,
    ]);
  });

  test("draws body segments in green", () => {
    const { ctx, calls } = createMockCtx();
    const state: GameState = initGame();
    render(ctx, state);

    const bodySegments = state.snake.slice(1);
    const bodyFillRects = calls.filter(
      (c) => c.method === "fillRect" && c.fillStyle === COLOR_BODY,
    );
    expect(bodyFillRects.length).toBe(bodySegments.length);

    for (const seg of bodySegments) {
      const found = bodyFillRects.some(
        (c) =>
          Array.isArray(c.args) &&
          c.args[0] === seg.x * CELL_SIZE &&
          c.args[1] === seg.y * CELL_SIZE &&
          c.args[2] === CELL_SIZE &&
          c.args[3] === CELL_SIZE,
      );
      expect(found).toBe(true);
    }
  });

  test("draws head after body (on top)", () => {
    const { ctx, calls } = createMockCtx();
    const state: GameState = initGame();
    render(ctx, state);

    const snakeFillRects = calls.filter(
      (c) =>
        c.method === "fillRect" &&
        (c.fillStyle === COLOR_HEAD || c.fillStyle === COLOR_BODY),
    );
    // The last snake-colored fillRect must be the head
    const last = snakeFillRects[snakeFillRects.length - 1];
    expect(last).toBeDefined();
    expect(last.fillStyle).toBe(COLOR_HEAD);
  });
});

describe("food rendering", () => {
  test("draws food as red filled rectangle", () => {
    const { ctx, calls } = createMockCtx();
    const state: GameState = initGame();
    render(ctx, state);

    const foodFillRects = calls.filter(
      (c) => c.method === "fillRect" && c.fillStyle === COLOR_FOOD,
    );
    expect(foodFillRects.length).toBe(1);
    expect(foodFillRects[0].args).toEqual([
      state.food.x * CELL_SIZE,
      state.food.y * CELL_SIZE,
      CELL_SIZE,
      CELL_SIZE,
    ]);
  });
});

describe("edge cases", () => {
  test("handles empty snake gracefully (no crash)", () => {
    const { ctx } = createMockCtx();
    const state: GameState = { ...initGame(), snake: [] };
    expect(() => render(ctx, state)).not.toThrow();
  });
});
