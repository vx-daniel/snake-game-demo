import { beforeEach, describe, expect, test } from "bun:test";
import { DIR_DOWN, DIR_LEFT, DIR_RIGHT, DIR_UP } from "../src/public/game.js";
import { changeDirection, drainInput, inputQueue, KEY_TO_DIR } from "../src/public/input.js";

describe("changeDirection", () => {
  // 8 valid turns
  test("RIGHT → UP is valid", () => {
    expect(changeDirection(DIR_RIGHT, DIR_UP)).toEqual(DIR_UP);
  });
  test("RIGHT → DOWN is valid", () => {
    expect(changeDirection(DIR_RIGHT, DIR_DOWN)).toEqual(DIR_DOWN);
  });
  test("LEFT → UP is valid", () => {
    expect(changeDirection(DIR_LEFT, DIR_UP)).toEqual(DIR_UP);
  });
  test("LEFT → DOWN is valid", () => {
    expect(changeDirection(DIR_LEFT, DIR_DOWN)).toEqual(DIR_DOWN);
  });
  test("UP → LEFT is valid", () => {
    expect(changeDirection(DIR_UP, DIR_LEFT)).toEqual(DIR_LEFT);
  });
  test("UP → RIGHT is valid", () => {
    expect(changeDirection(DIR_UP, DIR_RIGHT)).toEqual(DIR_RIGHT);
  });
  test("DOWN → LEFT is valid", () => {
    expect(changeDirection(DIR_DOWN, DIR_LEFT)).toEqual(DIR_LEFT);
  });
  test("DOWN → RIGHT is valid", () => {
    expect(changeDirection(DIR_DOWN, DIR_RIGHT)).toEqual(DIR_RIGHT);
  });

  // 4 invalid reverses
  test("RIGHT → LEFT is blocked (reverse)", () => {
    expect(changeDirection(DIR_RIGHT, DIR_LEFT)).toEqual(DIR_RIGHT);
  });
  test("LEFT → RIGHT is blocked (reverse)", () => {
    expect(changeDirection(DIR_LEFT, DIR_RIGHT)).toEqual(DIR_LEFT);
  });
  test("UP → DOWN is blocked (reverse)", () => {
    expect(changeDirection(DIR_UP, DIR_DOWN)).toEqual(DIR_UP);
  });
  test("DOWN → UP is blocked (reverse)", () => {
    expect(changeDirection(DIR_DOWN, DIR_UP)).toEqual(DIR_DOWN);
  });

  // 4 same-direction (valid, returns newDir)
  test("RIGHT → RIGHT returns same direction", () => {
    expect(changeDirection(DIR_RIGHT, DIR_RIGHT)).toEqual(DIR_RIGHT);
  });
  test("LEFT → LEFT returns same direction", () => {
    expect(changeDirection(DIR_LEFT, DIR_LEFT)).toEqual(DIR_LEFT);
  });
  test("UP → UP returns same direction", () => {
    expect(changeDirection(DIR_UP, DIR_UP)).toEqual(DIR_UP);
  });
  test("DOWN → DOWN returns same direction", () => {
    expect(changeDirection(DIR_DOWN, DIR_DOWN)).toEqual(DIR_DOWN);
  });
});

describe("KEY_TO_DIR", () => {
  test("ArrowUp maps to DIR_UP", () => {
    expect(KEY_TO_DIR["ArrowUp"]).toEqual(DIR_UP);
  });
  test("ArrowDown maps to DIR_DOWN", () => {
    expect(KEY_TO_DIR["ArrowDown"]).toEqual(DIR_DOWN);
  });
  test("ArrowLeft maps to DIR_LEFT", () => {
    expect(KEY_TO_DIR["ArrowLeft"]).toEqual(DIR_LEFT);
  });
  test("ArrowRight maps to DIR_RIGHT", () => {
    expect(KEY_TO_DIR["ArrowRight"]).toEqual(DIR_RIGHT);
  });
  test("has exactly 4 entries", () => {
    expect(Object.keys(KEY_TO_DIR).length).toBe(4);
  });
});

describe("inputQueue", () => {
  beforeEach(() => {
    // Drain the queue before each test to ensure a clean state
    drainInput();
  });

  test("inputQueue is an array", () => {
    expect(Array.isArray(inputQueue)).toBe(true);
  });
  test("drainInput returns queue contents and clears it", () => {
    // Manually push to the queue to simulate input
    inputQueue.push(DIR_UP);
    inputQueue.push(DIR_LEFT);
    const result = drainInput();
    expect(result).toEqual([DIR_UP, DIR_LEFT]);
    expect(inputQueue.length).toBe(0);
  });
});
