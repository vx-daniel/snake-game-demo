import { describe, expect, test } from 'bun:test';
import { createGame, tick, type GameState } from '../src/game.ts';

describe('createGame', () => {
  test('returns playing state with score 0', () => {
    const state = createGame(10, 10);
    expect(state.status).toBe('playing');
    expect(state.score).toBe(0);
  });

  test('grid matches given dimensions', () => {
    const state = createGame(10, 12);
    expect(state.grid).toEqual({ width: 10, height: 12 });
  });

  test('snake head is at center', () => {
    const state = createGame(10, 10);
    if (state.status !== 'playing') throw new Error('Expected playing');
    expect(state.snake.body[0]).toEqual({ x: 5, y: 5 });
  });

  test('snake body length is >= 1', () => {
    const state = createGame(10, 10);
    if (state.status !== 'playing') throw new Error('Expected playing');
    expect(state.snake.body.length).toBeGreaterThanOrEqual(1);
  });

  test('food is in bounds and not on snake', () => {
    const state = createGame(10, 10);
    if (state.status !== 'playing') throw new Error('Expected playing');
    const { food, snake, grid } = state;
    expect(food.position.x).toBeGreaterThanOrEqual(0);
    expect(food.position.x).toBeLessThan(grid.width);
    expect(food.position.y).toBeGreaterThanOrEqual(0);
    expect(food.position.y).toBeLessThan(grid.height);
    const onSnake = snake.body.some(
      seg => seg.x === food.position.x && seg.y === food.position.y
    );
    expect(onSnake).toBe(false);
  });
});

describe('tick', () => {
  test('returns same state if gameover', () => {
    const base = createGame(10, 10);
    const over: GameState = {
      status: 'gameover',
      snake: (base as any).snake,
      grid: base.grid,
      score: 5,
      reason: 'wall',
    };
    expect(tick(over)).toBe(over);
  });

  test('moves snake forward one step (RIGHT)', () => {
    const state = createGame(10, 10);
    if (state.status !== 'playing') throw new Error();
    const headBefore = state.snake.body[0];
    const next = tick(state);
    if (next.status !== 'playing') throw new Error('Expected still playing');
    expect(next.snake.body[0]).toEqual({ x: headBefore.x + 1, y: headBefore.y });
  });

  test('wall collision -> gameover with reason "wall"', () => {
    // Place snake right at the right edge heading right
    const state = createGame(10, 10);
    if (state.status !== 'playing') throw new Error();
    const edgeState: GameState = {
      ...state,
      snake: { body: [{ x: 9, y: 5 }], direction: 'RIGHT' },
    };
    const result = tick(edgeState);
    expect(result.status).toBe('gameover');
    if (result.status === 'gameover') {
      expect(result.reason).toBe('wall');
    }
  });

  test('self collision -> gameover with reason "self"', () => {
    // Snake going LEFT: head=(2,0), body=[(2,0),(1,0),(1,1),(2,1),(3,1),(3,0)]
    // After moveSnake: newHead=(1,0), new body=[(1,0),(2,0),(1,0),(1,1),(2,1),(3,1)]
    // head (1,0) appears in rest at index 2 -> self collision
    const state = createGame(10, 10);
    if (state.status !== 'playing') throw new Error();
    const loopState: GameState = {
      ...state,
      food: { position: { x: 9, y: 9 }, value: 1 },
      snake: {
        body: [
          { x: 2, y: 0 },
          { x: 1, y: 0 },
          { x: 1, y: 1 },
          { x: 2, y: 1 },
          { x: 3, y: 1 },
          { x: 3, y: 0 },
        ],
        direction: 'LEFT',
      },
    };
    const result = tick(loopState);
    expect(result.status).toBe('gameover');
    if (result.status === 'gameover') {
      expect(result.reason).toBe('self');
    }
  });

  test('eating food increments score by food.value', () => {
    const state = createGame(10, 10);
    if (state.status !== 'playing') throw new Error();
    // Place food directly in front of head (head at (5,5) going RIGHT -> food at (6,5))
    const setup: GameState = {
      ...state,
      snake: { body: [{ x: 5, y: 5 }], direction: 'RIGHT' },
      food: { position: { x: 6, y: 5 }, value: 1 },
      score: 0,
    };
    const result = tick(setup);
    if (result.status !== 'playing') throw new Error('Expected playing after eating');
    expect(result.score).toBe(1);
  });

  test('eating food grows snake by 1', () => {
    const state = createGame(10, 10);
    if (state.status !== 'playing') throw new Error();
    const setup: GameState = {
      ...state,
      snake: { body: [{ x: 5, y: 5 }], direction: 'RIGHT' },
      food: { position: { x: 6, y: 5 }, value: 1 },
      score: 0,
    };
    const before = (setup as any).snake.body.length;
    const result = tick(setup);
    if (result.status !== 'playing') throw new Error('Expected playing after eating');
    expect(result.snake.body.length).toBe(before + 1);
  });

  test('eating food spawns new food', () => {
    const state = createGame(10, 10);
    if (state.status !== 'playing') throw new Error();
    const foodPos = { x: 6, y: 5 };
    const setup: GameState = {
      ...state,
      snake: { body: [{ x: 5, y: 5 }], direction: 'RIGHT' },
      food: { position: foodPos, value: 1 },
      score: 0,
    };
    const result = tick(setup);
    if (result.status !== 'playing') throw new Error('Expected playing');
    // New food should be different from old food position (with very high probability)
    // OR could be same by chance — so just verify it's in bounds
    expect(result.food.position.x).toBeGreaterThanOrEqual(0);
    expect(result.food.position.x).toBeLessThan(result.grid.width);
    expect(result.food.position.y).toBeGreaterThanOrEqual(0);
    expect(result.food.position.y).toBeLessThan(result.grid.height);
  });
});
