import { describe, test, expect } from "bun:test";
import {
  changeDirection,
  keyToDirection,
  createInputQueue,
  enqueueDirection,
  dequeueDirection,
} from "../src/input";

describe("changeDirection", () => {
  // Valid transitions (8)
  test("right → up returns 'up'", () => {
    expect(changeDirection("right", "up")).toBe("up");
  });

  test("right → down returns 'down'", () => {
    expect(changeDirection("right", "down")).toBe("down");
  });

  test("left → up returns 'up'", () => {
    expect(changeDirection("left", "up")).toBe("up");
  });

  test("left → down returns 'down'", () => {
    expect(changeDirection("left", "down")).toBe("down");
  });

  test("up → left returns 'left'", () => {
    expect(changeDirection("up", "left")).toBe("left");
  });

  test("up → right returns 'right'", () => {
    expect(changeDirection("up", "right")).toBe("right");
  });

  test("down → left returns 'left'", () => {
    expect(changeDirection("down", "left")).toBe("left");
  });

  test("down → right returns 'right'", () => {
    expect(changeDirection("down", "right")).toBe("right");
  });

  // Invalid transitions — reversals (4)
  test("right → left is rejected, returns 'right'", () => {
    expect(changeDirection("right", "left")).toBe("right");
  });

  test("left → right is rejected, returns 'left'", () => {
    expect(changeDirection("left", "right")).toBe("left");
  });

  test("up → down is rejected, returns 'up'", () => {
    expect(changeDirection("up", "down")).toBe("up");
  });

  test("down → up is rejected, returns 'down'", () => {
    expect(changeDirection("down", "up")).toBe("down");
  });

  // Same direction — no-ops (4)
  test("right → right returns 'right'", () => {
    expect(changeDirection("right", "right")).toBe("right");
  });

  test("left → left returns 'left'", () => {
    expect(changeDirection("left", "left")).toBe("left");
  });

  test("up → up returns 'up'", () => {
    expect(changeDirection("up", "up")).toBe("up");
  });

  test("down → down returns 'down'", () => {
    expect(changeDirection("down", "down")).toBe("down");
  });
});

describe("keyToDirection", () => {
  test("'ArrowUp' maps to 'up'", () => {
    expect(keyToDirection("ArrowUp")).toBe("up");
  });

  test("'ArrowDown' maps to 'down'", () => {
    expect(keyToDirection("ArrowDown")).toBe("down");
  });

  test("'ArrowLeft' maps to 'left'", () => {
    expect(keyToDirection("ArrowLeft")).toBe("left");
  });

  test("'ArrowRight' maps to 'right'", () => {
    expect(keyToDirection("ArrowRight")).toBe("right");
  });

  test("'Space' returns null", () => {
    expect(keyToDirection("Space")).toBeNull();
  });

  test("empty string returns null", () => {
    expect(keyToDirection("")).toBeNull();
  });
});

describe("input queue", () => {
  test("createInputQueue() returns empty array", () => {
    expect(createInputQueue()).toEqual([]);
  });

  test("enqueueDirection adds valid direction to empty queue", () => {
    expect(enqueueDirection([], "right", "up")).toEqual(["up"]);
  });

  test("enqueueDirection rejects reversal — returns unchanged queue", () => {
    expect(enqueueDirection([], "right", "left")).toEqual([]);
  });

  test("enqueueDirection rejects same direction — no-op", () => {
    expect(enqueueDirection([], "right", "right")).toEqual([]);
  });

  test("enqueueDirection validates against last queued direction, not currentDir", () => {
    // last queued is 'up', 'left' is valid from 'up'
    expect(enqueueDirection(["up"], "right", "left")).toEqual(["up", "left"]);
  });

  test("enqueueDirection caps queue at 2 entries", () => {
    const full = ["up", "left"] as const;
    expect(enqueueDirection([...full], "right", "right")).toEqual([
      "up",
      "left",
    ]);
  });

  test("dequeueDirection returns head and remaining queue", () => {
    expect(dequeueDirection(["up", "left"])).toEqual({
      direction: "up",
      queue: ["left"],
    });
  });

  test("dequeueDirection on empty queue returns null direction and empty queue", () => {
    expect(dequeueDirection([])).toEqual({ direction: null, queue: [] });
  });
});
