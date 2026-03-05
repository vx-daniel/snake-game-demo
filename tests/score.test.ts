import { describe, it, expect } from "bun:test";
import {
  createScoreBoard,
  updateScore,
  finalizeScore,
  formatScore,
} from "../src/score";

describe("createScoreBoard", () => {
  it("returns zeroed board", () => {
    const board = createScoreBoard();
    expect(board.current).toBe(0);
    expect(board.high).toBe(0);
    expect(board.history).toEqual([]);
  });
});

describe("updateScore", () => {
  it("adds points to current", () => {
    const board = createScoreBoard();
    const updated = updateScore(board, 10);
    expect(updated.current).toBe(10);
  });

  it("updates high when current exceeds it", () => {
    const board = createScoreBoard();
    const updated = updateScore(board, 50);
    expect(updated.high).toBe(50);
  });

  it("does not lower high when current is less", () => {
    let board = createScoreBoard();
    board = updateScore(board, 100);
    board = finalizeScore(board);
    board = updateScore(board, 10);
    expect(board.high).toBe(100);
  });
});

describe("finalizeScore", () => {
  it("pushes current score to history", () => {
    let board = createScoreBoard();
    board = updateScore(board, 42);
    board = finalizeScore(board);
    expect(board.history).toContain(42);
    expect(board.history.length).toBe(1);
  });

  it("resets current to 0", () => {
    let board = createScoreBoard();
    board = updateScore(board, 42);
    board = finalizeScore(board);
    expect(board.current).toBe(0);
  });

  it("keeps only last 10 scores", () => {
    let board = createScoreBoard();
    for (let i = 0; i < 11; i++) {
      board = updateScore(board, i + 1);
      board = finalizeScore(board);
    }
    expect(board.history.length).toBe(10);
    // Should contain 2–11, not 1
    expect(board.history).not.toContain(1);
    expect(board.history).toContain(11);
  });
});

describe("formatScore", () => {
  it("zero-pads to 6 digits", () => {
    expect(formatScore(42)).toBe("000042");
  });

  it("handles 0", () => {
    expect(formatScore(0)).toBe("000000");
  });

  it("handles exactly 6 digits", () => {
    expect(formatScore(123456)).toBe("123456");
  });

  it("handles numbers larger than 6 digits", () => {
    expect(formatScore(1234567)).toBe("1234567");
  });
});
