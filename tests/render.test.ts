import { beforeEach, describe, expect, test } from "bun:test";
import { CELL_SIZE, GRID_SIZE, initGame } from "../src/public/game.js";
import { render } from "../src/public/render.js";

/** Minimal mock for CanvasRenderingContext2D that records calls */
function createMockCtx() {
  const calls: Array<{ method: string; args: unknown[] }> = [];
  const props: Record<string, unknown> = {};

  return {
    calls,
    props,
    set fillStyle(v: string) {
      props.fillStyle = v;
      calls.push({ method: "set:fillStyle", args: [v] });
    },
    get fillStyle() {
      return props.fillStyle as string;
    },
    set strokeStyle(v: string) {
      props.strokeStyle = v;
      calls.push({ method: "set:strokeStyle", args: [v] });
    },
    get strokeStyle() {
      return props.strokeStyle as string;
    },
    set lineWidth(v: number) {
      props.lineWidth = v;
      calls.push({ method: "set:lineWidth", args: [v] });
    },
    get lineWidth() {
      return props.lineWidth as number;
    },
    fillRect(...args: number[]) {
      calls.push({ method: "fillRect", args });
    },
    clearRect(...args: number[]) {
      calls.push({ method: "clearRect", args });
    },
    beginPath() {
      calls.push({ method: "beginPath", args: [] });
    },
    moveTo(...args: number[]) {
      calls.push({ method: "moveTo", args });
    },
    lineTo(...args: number[]) {
      calls.push({ method: "lineTo", args });
    },
    stroke() {
      calls.push({ method: "stroke", args: [] });
    },
    set font(v: string) {
      props.font = v;
      calls.push({ method: "set:font", args: [v] });
    },
    get font() {
      return props.font as string;
    },
    set textAlign(v: string) {
      props.textAlign = v;
      calls.push({ method: "set:textAlign", args: [v] });
    },
    get textAlign() {
      return props.textAlign as string;
    },
    set textBaseline(v: string) {
      props.textBaseline = v;
      calls.push({ method: "set:textBaseline", args: [v] });
    },
    get textBaseline() {
      return props.textBaseline as string;
    },
    fillText(...args: unknown[]) {
      calls.push({ method: "fillText", args });
    },
  };
}

const CANVAS_SIZE = GRID_SIZE * CELL_SIZE; // 400

describe("render", () => {
  describe("render function", () => {
    test("is a function", () => {
      expect(typeof render).toBe("function");
    });

    test("is callable with ctx and state without throwing", () => {
      const ctx = createMockCtx();
      const state = initGame();
      expect(() => render(ctx as unknown as CanvasRenderingContext2D, state)).not.toThrow();
    });

    test("produces drawing calls when called", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);
      expect(ctx.calls.length).toBeGreaterThan(0);
    });
  });

  describe("background", () => {
    test("first fillStyle set is the background color #1a1a2e", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);
      const firstFillStyle = ctx.calls.find((c) => c.method === "set:fillStyle");
      expect(firstFillStyle).toBeDefined();
      expect(firstFillStyle!.args[0]).toBe("#1a1a2e");
    });

    test("fills the full canvas (0, 0, 400, 400) with background color", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);

      // Find the index of the first background fillStyle set
      const bgStyleIdx = ctx.calls.findIndex(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#1a1a2e",
      );
      // Find the next fillRect after it
      const bgFillIdx = ctx.calls.findIndex((c, i) => i > bgStyleIdx && c.method === "fillRect");
      expect(bgFillIdx).toBeGreaterThan(bgStyleIdx);
      expect(ctx.calls[bgFillIdx].args).toEqual([0, 0, CANVAS_SIZE, CANVAS_SIZE]);
    });

    test("background is drawn before grid lines", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);

      const bgFillIdx = ctx.calls.findIndex(
        (c) =>
          c.method === "fillRect" &&
          JSON.stringify(c.args) === JSON.stringify([0, 0, CANVAS_SIZE, CANVAS_SIZE]),
      );
      const firstStrokeIdx = ctx.calls.findIndex((c) => c.method === "set:strokeStyle");
      expect(bgFillIdx).toBeGreaterThanOrEqual(0);
      expect(firstStrokeIdx).toBeGreaterThan(bgFillIdx);
    });
  });

  describe("grid lines", () => {
    test("sets strokeStyle to #2a2a3e for grid lines", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);

      const gridStroke = ctx.calls.find(
        (c) => c.method === "set:strokeStyle" && c.args[0] === "#2a2a3e",
      );
      expect(gridStroke).toBeDefined();
    });

    test("calls beginPath for grid lines", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);

      const beginPathCalls = ctx.calls.filter((c) => c.method === "beginPath");
      expect(beginPathCalls.length).toBeGreaterThan(0);
    });

    test("calls stroke to draw grid lines", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);

      const strokeCalls = ctx.calls.filter((c) => c.method === "stroke");
      expect(strokeCalls.length).toBeGreaterThan(0);
    });

    test("draws moveTo/lineTo pairs for grid columns and rows", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);

      // Grid lines loop from i=1 to GRID_SIZE-1, so GRID_SIZE-1 vertical + GRID_SIZE-1 horizontal lines
      // Each line is: moveTo + lineTo = 2 calls, so 2 * 2 * (GRID_SIZE - 1) moveTo/lineTo pairs
      const moveToCalls = ctx.calls.filter((c) => c.method === "moveTo");
      const lineToCalls = ctx.calls.filter((c) => c.method === "lineTo");
      // 2*(GRID_SIZE-1) moveTo calls: one per column + one per row
      expect(moveToCalls.length).toBe(2 * (GRID_SIZE - 1));
      expect(lineToCalls.length).toBe(2 * (GRID_SIZE - 1));
    });

    test("grid lines span full canvas width and height", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);

      // Every vertical grid line should go from y=0 to y=CANVAS_SIZE
      // Every horizontal grid line should go from x=0 to x=CANVAS_SIZE
      const lineToArgs = ctx.calls.filter((c) => c.method === "lineTo").map((c) => c.args);
      const spansCanvas = lineToArgs.some(
        (args) => args[0] === CANVAS_SIZE || args[1] === CANVAS_SIZE,
      );
      expect(spansCanvas).toBe(true);
    });

    test("grid lines are drawn after background but before food", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);

      const gridStrokeIdx = ctx.calls.findIndex(
        (c) => c.method === "set:strokeStyle" && c.args[0] === "#2a2a3e",
      );
      const foodFillStyleIdx = ctx.calls.findIndex(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#ff0040",
      );
      expect(gridStrokeIdx).toBeGreaterThanOrEqual(0);
      expect(foodFillStyleIdx).toBeGreaterThan(gridStrokeIdx);
    });
  });

  describe("food", () => {
    test("sets fillStyle to #ff0040 for food", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);

      const foodStyle = ctx.calls.find(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#ff0040",
      );
      expect(foodStyle).toBeDefined();
    });

    test("draws food at correct pixel coordinates", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);

      const foodStyleIdx = ctx.calls.findIndex(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#ff0040",
      );
      // Next fillRect after food style is set should be the food rect
      const foodFillIdx = ctx.calls.findIndex(
        (c, i) => i > foodStyleIdx && c.method === "fillRect",
      );
      expect(foodFillIdx).toBeGreaterThan(foodStyleIdx);
      expect(ctx.calls[foodFillIdx].args).toEqual([
        state.food.x * CELL_SIZE,
        state.food.y * CELL_SIZE,
        CELL_SIZE,
        CELL_SIZE,
      ]);
    });

    test("food is drawn before snake body", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);

      const foodFillStyleIdx = ctx.calls.findIndex(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#ff0040",
      );
      const snakeBodyFillStyleIdx = ctx.calls.findIndex(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#00ff41",
      );
      expect(foodFillStyleIdx).toBeGreaterThanOrEqual(0);
      expect(snakeBodyFillStyleIdx).toBeGreaterThan(foodFillStyleIdx);
    });
  });

  describe("snake body", () => {
    test("sets fillStyle to #00ff41 for snake body segments", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);

      const bodyStyle = ctx.calls.find(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#00ff41",
      );
      expect(bodyStyle).toBeDefined();
    });

    test("draws a fillRect for each body segment (indices 1+)", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);

      const bodyStyleIdx = ctx.calls.findIndex(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#00ff41",
      );
      const headStyleIdx = ctx.calls.findIndex(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#00cc33",
      );

      // fillRect calls between body style set and head style set
      const bodyFillCalls = ctx.calls.filter(
        (c, i) => i > bodyStyleIdx && i < headStyleIdx && c.method === "fillRect",
      );
      // snake has 3 segments; indices 1 and 2 are body
      expect(bodyFillCalls.length).toBe(state.snake.length - 1);
    });

    test("body segments are drawn at correct pixel coordinates", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);

      const bodyStyleIdx = ctx.calls.findIndex(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#00ff41",
      );
      const headStyleIdx = ctx.calls.findIndex(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#00cc33",
      );

      const bodyFillCalls = ctx.calls.filter(
        (c, i) => i > bodyStyleIdx && i < headStyleIdx && c.method === "fillRect",
      );

      for (let i = 1; i < state.snake.length; i++) {
        const seg = state.snake[i];
        expect(bodyFillCalls[i - 1].args).toEqual([
          seg.x * CELL_SIZE,
          seg.y * CELL_SIZE,
          CELL_SIZE,
          CELL_SIZE,
        ]);
      }
    });
  });

  describe("snake head", () => {
    test("sets fillStyle to #00cc33 (distinct darker green) for snake head", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);

      const headStyle = ctx.calls.find(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#00cc33",
      );
      expect(headStyle).toBeDefined();
    });

    test("head color is different from body color", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);

      const bodyStyle = ctx.calls.find(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#00ff41",
      );
      const headStyle = ctx.calls.find(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#00cc33",
      );
      expect(bodyStyle).toBeDefined();
      expect(headStyle).toBeDefined();
      expect(bodyStyle!.args[0]).not.toBe(headStyle!.args[0]);
    });

    test("draws head at snake[0] pixel coordinates", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);

      const headStyleIdx = ctx.calls.findLastIndex(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#00cc33",
      );
      const headFillIdx = ctx.calls.findIndex(
        (c, i) => i > headStyleIdx && c.method === "fillRect",
      );
      expect(headFillIdx).toBeGreaterThan(headStyleIdx);
      expect(ctx.calls[headFillIdx].args).toEqual([
        state.snake[0].x * CELL_SIZE,
        state.snake[0].y * CELL_SIZE,
        CELL_SIZE,
        CELL_SIZE,
      ]);
    });

    test("snake head is drawn after body segments", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);

      const bodyStyleIdx = ctx.calls.findIndex(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#00ff41",
      );
      const headStyleIdx = ctx.calls.findIndex(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#00cc33",
      );
      expect(bodyStyleIdx).toBeGreaterThanOrEqual(0);
      expect(headStyleIdx).toBeGreaterThan(bodyStyleIdx);
    });
  });

  describe("draw order", () => {
    test("overall draw order: background → grid → food → body → head", () => {
      const ctx = createMockCtx();
      const state = initGame();
      render(ctx as unknown as CanvasRenderingContext2D, state);

      const bgStyleIdx = ctx.calls.findIndex(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#1a1a2e",
      );
      const gridStyleIdx = ctx.calls.findIndex(
        (c) => c.method === "set:strokeStyle" && c.args[0] === "#2a2a3e",
      );
      const foodStyleIdx = ctx.calls.findIndex(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#ff0040",
      );
      const bodyStyleIdx = ctx.calls.findIndex(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#00ff41",
      );
      const headStyleIdx = ctx.calls.findIndex(
        (c) => c.method === "set:fillStyle" && c.args[0] === "#00cc33",
      );

      expect(bgStyleIdx).toBeGreaterThanOrEqual(0);
      expect(gridStyleIdx).toBeGreaterThan(bgStyleIdx);
      expect(foodStyleIdx).toBeGreaterThan(gridStyleIdx);
      expect(bodyStyleIdx).toBeGreaterThan(foodStyleIdx);
      expect(headStyleIdx).toBeGreaterThan(bodyStyleIdx);
    });
  });

  describe("game over overlay", () => {
    test("draws semi-transparent overlay when gameOver is true", () => {
      const ctx = createMockCtx();
      const state = { ...initGame(), gameOver: true, lives: 0, score: 42 };
      render(ctx as unknown as CanvasRenderingContext2D, state);
      // Overlay is a fillRect covering the full canvas with semi-transparent fill
      const overlayFill = ctx.calls.find(
        (c) =>
          c.method === "set:fillStyle" &&
          typeof c.args[0] === "string" &&
          (c.args[0] as string).startsWith("rgba("),
      );
      expect(overlayFill).toBeDefined();
      // Full canvas fillRect after the overlay fill style
      const overlayIdx = ctx.calls.indexOf(overlayFill!);
      const rectAfter = ctx.calls.slice(overlayIdx).find((c) => c.method === "fillRect");
      expect(rectAfter!.args).toEqual([0, 0, GRID_SIZE * CELL_SIZE, GRID_SIZE * CELL_SIZE]);
    });

    test("draws 'GAME OVER' text when gameOver is true", () => {
      const ctx = createMockCtx();
      const state = { ...initGame(), gameOver: true, lives: 0, score: 42 };
      render(ctx as unknown as CanvasRenderingContext2D, state);
      const gameOverText = ctx.calls.find(
        (c) => c.method === "fillText" && c.args[0] === "GAME OVER",
      );
      expect(gameOverText).toBeDefined();
    });

    test("draws final score when gameOver is true", () => {
      const ctx = createMockCtx();
      const state = { ...initGame(), gameOver: true, lives: 0, score: 42 };
      render(ctx as unknown as CanvasRenderingContext2D, state);
      const scoreText = ctx.calls.find(
        (c) =>
          c.method === "fillText" &&
          typeof c.args[0] === "string" &&
          (c.args[0] as string).includes("42"),
      );
      expect(scoreText).toBeDefined();
    });

    test("does not draw overlay when gameOver is false", () => {
      const ctx = createMockCtx();
      const state = initGame(); // gameOver: false
      render(ctx as unknown as CanvasRenderingContext2D, state);
      const fillTextCalls = ctx.calls.filter((c) => c.method === "fillText");
      expect(fillTextCalls).toHaveLength(0);
    });

    test("text is horizontally centered on canvas", () => {
      const ctx = createMockCtx();
      const state = { ...initGame(), gameOver: true, lives: 0 };
      render(ctx as unknown as CanvasRenderingContext2D, state);
      const alignCall = ctx.calls.find(
        (c) => c.method === "set:textAlign" && c.args[0] === "center",
      );
      expect(alignCall).toBeDefined();
    });
  });
});
