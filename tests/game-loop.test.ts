import { describe, it, expect } from 'bun:test';
import { tick, shouldTick, TICK_INTERVAL_MS } from '../src/game-loop';
import { initGame } from '../src/game';

describe('tick', () => {
  it('is a no-op when gameOver is true', () => {
    const state = initGame();
    state.gameOver = true;
    const origSnake = [...state.snake.map(p => ({ ...p }))];
    const queue = tick(state, ['up']);
    expect(state.snake).toEqual(origSnake);
    expect(queue).toEqual(['up']); // queue unchanged
  });

  it('moves snake forward when no input queued', () => {
    const state = initGame(); // snake at (10,10) moving right
    const headBefore = { ...state.snake[0] };
    tick(state, []);
    expect(state.snake[0].x).toBe(headBefore.x + 1);
    expect(state.snake[0].y).toBe(headBefore.y);
  });

  it('applies first direction from queue', () => {
    const state = initGame(); // moving right
    tick(state, ['up']);
    expect(state.direction).toBe('up');
    expect(state.snake[0].y).toBe(9); // moved up (y-1)
  });

  it('returns remaining queue after dequeue', () => {
    const state = initGame();
    const remaining = tick(state, ['up', 'left']);
    expect(remaining).toEqual(['left']);
  });

  it('keeps current direction when queue is empty', () => {
    const state = initGame(); // moving right
    tick(state, []);
    expect(state.direction).toBe('right');
  });

  it('triggers death on wall collision', () => {
    const state = initGame();
    state.snake[0] = { x: 19, y: 10 }; // at right edge
    state.direction = 'right';
    tick(state, []);
    // Snake should be reset (lives decremented, snake repositioned)
    expect(state.lives).toBe(2); // DEFAULT_LIVES - 1
  });

  it('sets gameOver when no lives remain', () => {
    const state = initGame();
    state.lives = 1;
    state.snake[0] = { x: 19, y: 10 };
    state.direction = 'right';
    tick(state, []);
    expect(state.gameOver).toBe(true);
  });

  it('triggers death on self-collision', () => {
    const state = initGame();
    // Create a snake that will collide with itself.
    // The target segment (4,5) must NOT be the tail — moveSnake pops the
    // tail before collision checks, so if the target were the last element
    // it would already be gone. Add an extra segment so (4,5) survives.
    state.snake = [
      { x: 5, y: 5 },  // head
      { x: 6, y: 5 },
      { x: 6, y: 6 },
      { x: 5, y: 6 },
      { x: 4, y: 6 },
      { x: 4, y: 5 },  // collision target — NOT the tail
      { x: 3, y: 5 },  // actual tail (gets popped by moveSnake)
    ];
    state.direction = 'left'; // head moves to (4,5) → self collision
    tick(state, []);
    expect(state.lives).toBe(2);
  });

  it('increments score when snake eats food', () => {
    const state = initGame();
    // Place food one step ahead of snake head
    state.food = { x: state.snake[0].x + 1, y: state.snake[0].y };
    state.direction = 'right';
    const scoreBefore = state.score;
    tick(state, []);
    expect(state.score).toBe(scoreBefore + 10);
  });

  it('sets shouldGrow when food is eaten', () => {
    const state = initGame();
    state.food = { x: state.snake[0].x + 1, y: state.snake[0].y };
    state.direction = 'right';
    tick(state, []);
    // shouldGrow is set by checkEating; next tick moveSnake will skip tail removal
    expect(state.shouldGrow).toBe(true);
  });
});

describe('shouldTick', () => {
  it('returns tick=true when accumulated >= interval', () => {
    const result = shouldTick(150);
    expect(result).toEqual({ tick: true, remaining: 25 });
  });

  it('returns tick=false when accumulated < interval', () => {
    const result = shouldTick(100);
    expect(result).toEqual({ tick: false, remaining: 100 });
  });

  it('handles exact interval boundary', () => {
    const result = shouldTick(125);
    expect(result).toEqual({ tick: true, remaining: 0 });
  });

  it('TICK_INTERVAL_MS is 100-125ms (8-10 ticks/sec)', () => {
    expect(TICK_INTERVAL_MS).toBeGreaterThanOrEqual(100);
    expect(TICK_INTERVAL_MS).toBeLessThanOrEqual(125);
  });
});
