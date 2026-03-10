import { describe, expect, test } from "bun:test";
import { type Direction, handleDeath, initGame, resetSnake } from "../src/game";

describe("handleDeath", () => {
  describe("with lives remaining", () => {
    test("decrements lives by 1", () => {
      const state = initGame();
      handleDeath(state);
      expect(state.lives).toBe(2);
    });

    test("resets snake to starting position", () => {
      const state = initGame();
      state.snake[0] = { x: 15, y: 15 };
      state.score = 50;
      handleDeath(state);
      expect(state.snake).toEqual(resetSnake().snake);
    });

    test("resets direction to right", () => {
      const state = initGame();
      state.direction = "up";
      handleDeath(state);
      expect(state.direction as Direction).toBe("right");
    });

    test("preserves score across death", () => {
      const state = initGame();
      state.score = 50;
      handleDeath(state);
      expect(state.score).toBe(50);
    });

    test("preserves food position across death", () => {
      const state = initGame();
      state.food = { x: 3, y: 7 };
      handleDeath(state);
      expect(state.food).toEqual({ x: 3, y: 7 });
    });

    test("resets shouldGrow to false", () => {
      const state = initGame();
      state.shouldGrow = true;
      handleDeath(state);
      expect(state.shouldGrow).toBe(false);
    });

    test("does not set gameOver when lives remain", () => {
      const state = initGame();
      handleDeath(state);
      expect(state.gameOver).toBe(false);
    });

    test("returns the state object", () => {
      const state = initGame();
      const result = handleDeath(state);
      expect(result).toBe(state);
    });
  });

  describe("with no lives remaining (last life lost)", () => {
    test("sets gameOver to true when lives reach 0", () => {
      const state = initGame();
      state.lives = 1;
      handleDeath(state);
      expect(state.lives).toBe(0);
      expect(state.gameOver).toBe(true);
    });

    test("does not reset snake on game over", () => {
      const state = initGame();
      state.lives = 1;
      state.snake = [
        { x: 15, y: 15 },
        { x: 14, y: 15 },
        { x: 13, y: 15 },
      ];
      handleDeath(state);
      expect(state.snake).not.toEqual(resetSnake().snake);
    });
  });
});
