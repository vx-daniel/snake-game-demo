import { describe, it, expect } from "bun:test";
import { createDifficulty, getTickInterval } from "../src/difficulty";

describe("createDifficulty", () => {
  it("returns default values", () => {
    const d = createDifficulty();
    expect(d.initialSpeed).toBe(200);
    expect(d.speedIncrement).toBe(15);
    expect(d.maxSpeed).toBe(50);
    expect(d.pointsPerSpeedUp).toBe(5);
  });

  it("merges overrides", () => {
    const d = createDifficulty({ maxSpeed: 30 });
    expect(d.maxSpeed).toBe(30);
    expect(d.initialSpeed).toBe(200);
  });
});

describe("getTickInterval", () => {
  it("returns initialSpeed at score 0", () => {
    const d = createDifficulty();
    expect(getTickInterval(d, 0)).toBe(200);
  });

  it("decreases speed every N points", () => {
    const d = createDifficulty();
    expect(getTickInterval(d, 5)).toBe(185);
    expect(getTickInterval(d, 10)).toBe(170);
  });

  it("never goes below maxSpeed", () => {
    const d = createDifficulty();
    expect(getTickInterval(d, 1000)).toBe(50);
  });

  it("handles negative score as 0", () => {
    const d = createDifficulty();
    expect(getTickInterval(d, -5)).toBe(200);
  });
});
