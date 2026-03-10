import { describe, expect, test } from "bun:test";
import { CELL_SIZE, GRID_HEIGHT, GRID_WIDTH, initGame } from "../src/game";
import { render, renderGameOver } from "../src/render";

interface DrawCall {
  method: string;
  args: unknown[];
  fillStyle?: string;
  strokeStyle?: string;
  font?: string;
  textAlign?: string;
  globalAlpha?: number;
}

function createMockCtx() {
  const calls: DrawCall[] = [];
  let currentFillStyle = "";
  let currentStrokeStyle = "";
  let currentFont = "";
  let currentTextAlign = "";
  let currentTextBaseline = "";
  let currentGlobalAlpha = 1;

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
    get font() {
      return currentFont;
    },
    set font(v: string) {
      currentFont = v;
    },
    get textAlign() {
      return currentTextAlign;
    },
    set textAlign(v: string) {
      currentTextAlign = v;
    },
    get textBaseline() {
      return currentTextBaseline;
    },
    set textBaseline(v: string) {
      currentTextBaseline = v;
    },
    get globalAlpha() {
      return currentGlobalAlpha;
    },
    set globalAlpha(v: number) {
      currentGlobalAlpha = v;
    },
    lineWidth: 0,
    fillRect(x: number, y: number, w: number, h: number) {
      calls.push({
        method: "fillRect",
        args: [x, y, w, h],
        fillStyle: currentFillStyle,
        globalAlpha: currentGlobalAlpha,
      });
    },
    fillText(text: string, x: number, y: number) {
      calls.push({
        method: "fillText",
        args: [text, x, y],
        fillStyle: currentFillStyle,
        font: currentFont,
        textAlign: currentTextAlign,
        globalAlpha: currentGlobalAlpha,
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
    save() {
      calls.push({ method: "save", args: [] });
    },
    restore() {
      calls.push({ method: "restore", args: [] });
    },
  } as unknown as CanvasRenderingContext2D;

  return { ctx, calls };
}

describe("renderGameOver", () => {
  test("draws semi-transparent overlay covering full canvas", () => {
    const { ctx, calls } = createMockCtx();
    const state = initGame();
    state.gameOver = true;
    state.score = 70;
    renderGameOver(ctx, state);
    const overlayFill = calls.find(
      (c) =>
        c.method === "fillRect" &&
        c.globalAlpha !== undefined &&
        c.globalAlpha < 1,
    );
    expect(overlayFill).toBeDefined();
    expect(overlayFill?.args).toEqual([
      0,
      0,
      GRID_WIDTH * CELL_SIZE,
      GRID_HEIGHT * CELL_SIZE,
    ]);
  });

  test('draws "GAME OVER" text', () => {
    const { ctx, calls } = createMockCtx();
    const state = initGame();
    state.gameOver = true;
    renderGameOver(ctx, state);
    const gameOverText = calls.find(
      (c) => c.method === "fillText" && (c.args[0] as string) === "GAME OVER",
    );
    expect(gameOverText).toBeDefined();
  });

  test("draws score text with current score value", () => {
    const { ctx, calls } = createMockCtx();
    const state = initGame();
    state.gameOver = true;
    state.score = 70;
    renderGameOver(ctx, state);
    const scoreText = calls.find(
      (c) => c.method === "fillText" && (c.args[0] as string).includes("70"),
    );
    expect(scoreText).toBeDefined();
  });

  test("draws play-again instruction text", () => {
    const { ctx, calls } = createMockCtx();
    const state = initGame();
    state.gameOver = true;
    renderGameOver(ctx, state);
    const playAgainText = calls.find(
      (c) =>
        c.method === "fillText" &&
        (c.args[0] as string).toLowerCase().includes("enter"),
    );
    expect(playAgainText).toBeDefined();
  });

  test("uses save/restore to isolate context state", () => {
    const { ctx, calls } = createMockCtx();
    const state = initGame();
    state.gameOver = true;
    renderGameOver(ctx, state);
    expect(calls[0].method).toBe("save");
    expect(calls[calls.length - 1].method).toBe("restore");
  });
});

describe("render with gameOver", () => {
  test("includes game over overlay when gameOver is true", () => {
    const { ctx, calls } = createMockCtx();
    const state = initGame();
    state.gameOver = true;
    render(ctx, state);
    const gameOverText = calls.find(
      (c) => c.method === "fillText" && (c.args[0] as string) === "GAME OVER",
    );
    expect(gameOverText).toBeDefined();
  });

  test("does NOT include game over overlay when gameOver is false", () => {
    const { ctx, calls } = createMockCtx();
    const state = initGame();
    render(ctx, state);
    const gameOverText = calls.find(
      (c) => c.method === "fillText" && (c.args[0] as string) === "GAME OVER",
    );
    expect(gameOverText).toBeUndefined();
  });
});

describe("restart state", () => {
  test("initGame resets score to 0, lives to 3, and starting snake", () => {
    const fresh = initGame();
    expect(fresh.score).toBe(0);
    expect(fresh.lives).toBe(3);
    expect(fresh.gameOver).toBe(false);
    expect(fresh.snake[0]).toEqual({ x: 10, y: 10 });
    expect(fresh.snake).toHaveLength(3);
    expect(fresh.direction).toBe("right");
  });
});
