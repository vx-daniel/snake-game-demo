import { describe, expect, test } from "bun:test";
import { handleDeath, initGame, resetSnake } from "../src/public/game.js";

describe("handleDeath", () => {
  // Sanity: initial lives
  test("initGame starts with 3 lives", () => {
    expect(initGame().lives).toBe(3);
  });

  // Lives > 1: game continues
  test("decrements lives by 1", () => {
    const state = initGame();
    const next = handleDeath(state);
    expect(next.lives).toBe(2);
  });

  test("resets snake to starting position", () => {
    const state = { ...initGame(), snake: [{ x: 5, y: 5 }] };
    const next = handleDeath(state);
    const fresh = resetSnake();
    expect(next.snake).toEqual(fresh.snake);
  });

  test("resets direction to starting direction", () => {
    const state = { ...initGame(), direction: { x: 0, y: -1 } };
    const next = handleDeath(state);
    const fresh = resetSnake();
    expect(next.direction).toEqual(fresh.direction);
  });

  test("preserves score across deaths", () => {
    const state = { ...initGame(), score: 50 };
    const next = handleDeath(state);
    expect(next.score).toBe(50);
  });

  test("preserves food position across deaths", () => {
    const food = { x: 3, y: 7 };
    const state = { ...initGame(), food };
    const next = handleDeath(state);
    expect(next.food).toEqual(food);
  });

  // Lives = 1: game over
  test("sets gameOver to true when lives reach 0", () => {
    const state = { ...initGame(), lives: 1 };
    const next = handleDeath(state);
    expect(next.gameOver).toBe(true);
  });

  test("sets lives to 0 when last life lost", () => {
    const state = { ...initGame(), lives: 1 };
    const next = handleDeath(state);
    expect(next.lives).toBe(0);
  });

  test("gameOver remains false when lives remain", () => {
    const state = { ...initGame(), lives: 2 };
    const next = handleDeath(state);
    expect(next.gameOver).toBe(false);
  });

  // Purity: no mutation
  test("does not mutate the input state", () => {
    const state = initGame();
    const originalLives = state.lives;
    handleDeath(state);
    expect(state.lives).toBe(originalLives);
  });
});
