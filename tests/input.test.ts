import { describe, it, expect } from 'bun:test';
import {
  createInputQueue,
  enqueueDirection,
  dequeueDirection,
  processInput,
  type InputQueue,
} from '../src/input';
import { createGame } from '../src/game';

describe('createInputQueue', () => {
  it('returns empty queue', () => {
    const q = createInputQueue('RIGHT');
    expect(q.directions).toEqual([]);
    expect(q.currentDirection).toBe('RIGHT');
  });
});

describe('enqueueDirection', () => {
  it('adds a direction retrievable via dequeue', () => {
    const q = createInputQueue('RIGHT');
    const q2 = enqueueDirection(q, 'UP');
    const { direction } = dequeueDirection(q2);
    expect(direction).toBe('UP');
  });

  it('caps at 2 buffered directions (third is dropped)', () => {
    let q = createInputQueue('RIGHT');
    q = enqueueDirection(q, 'UP');
    q = enqueueDirection(q, 'LEFT');
    q = enqueueDirection(q, 'DOWN');
    expect(q.directions.length).toBe(2);
    expect(q.directions[0]).toBe('UP');
    expect(q.directions[1]).toBe('LEFT');
  });

  it('rejects opposite of last queued direction', () => {
    let q = createInputQueue('UP');
    q = enqueueDirection(q, 'RIGHT');
    q = enqueueDirection(q, 'LEFT'); // opposite of RIGHT — rejected
    expect(q.directions).toEqual(['RIGHT']);
  });

  it('rejects opposite of currentDirection when queue is empty', () => {
    let q = createInputQueue('RIGHT');
    q = enqueueDirection(q, 'LEFT'); // opposite of RIGHT — rejected
    expect(q.directions).toEqual([]);
  });
});

describe('dequeueDirection', () => {
  it('returns null direction for empty queue', () => {
    const q = createInputQueue('RIGHT');
    const result = dequeueDirection(q);
    expect(result.direction).toBeNull();
    expect(result.queue.directions).toEqual([]);
  });

  it('returns directions in FIFO order', () => {
    let q = createInputQueue('RIGHT');
    q = enqueueDirection(q, 'UP');
    q = enqueueDirection(q, 'LEFT');
    const first = dequeueDirection(q);
    expect(first.direction).toBe('UP');
    const second = dequeueDirection(first.queue);
    expect(second.direction).toBe('LEFT');
  });
});

describe('processInput', () => {
  it('dequeues direction, changes snake direction, ticks game', () => {
    const state = createGame(10, 10);
    // snake starts going RIGHT at center
    let q = createInputQueue('RIGHT');
    q = enqueueDirection(q, 'UP');
    const result = processInput(state, q);
    expect(result.queue.directions).toEqual([]);
    expect(result.state.snake.direction).toBe('UP');
  });

  it('with empty queue ticks game with current direction', () => {
    const state = createGame(10, 10);
    const q = createInputQueue('RIGHT');
    const headBefore = state.snake.segments[0];
    const result = processInput(state, q);
    expect(result.state.status).toBe('playing');
    // snake should have moved
    expect(result.state.snake.segments[0]).not.toEqual(headBefore);
  });

  it('on gameover state returns unchanged', () => {
    const state = createGame(10, 10);
    const gameoverState = { ...state, status: 'gameover' as const, reason: 'test' };
    const q = createInputQueue('RIGHT');
    const result = processInput(gameoverState, q);
    expect(result.state).toBe(gameoverState);
    expect(result.queue).toBe(q);
  });
});
