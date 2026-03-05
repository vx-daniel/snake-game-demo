import { describe, test, expect } from 'bun:test';
import {
  // Types
  type GameState,
  type Direction,
  // Game
  createGame,
  tick,
  // Input
  createInputQueue,
  enqueueDirection,
  dequeueDirection,
  processInput,
  // Score
  createScoreBoard,
  updateScore,
  // Difficulty
  createDifficulty,
  getTickInterval,
  // Renderer
  renderGame,
  // Grid
  createGrid,
  isInBounds,
  // Utilities
  movePoint,
  pointsEqual,
  oppositeDirection,
} from '../src/lib';

describe('barrel smoke test', () => {
  test('can import key symbols from barrel', () => {
    expect(createGame).toBeDefined();
    expect(tick).toBeDefined();
    expect(createInputQueue).toBeDefined();
    expect(enqueueDirection).toBeDefined();
    expect(dequeueDirection).toBeDefined();
    expect(processInput).toBeDefined();
    expect(createScoreBoard).toBeDefined();
    expect(updateScore).toBeDefined();
    expect(createDifficulty).toBeDefined();
    expect(getTickInterval).toBeDefined();
    expect(renderGame).toBeDefined();
    expect(createGrid).toBeDefined();
    expect(isInBounds).toBeDefined();
    expect(movePoint).toBeDefined();
    expect(pointsEqual).toBeDefined();
    expect(oppositeDirection).toBeDefined();
  });
});

describe('scripted game: score increases on food eaten', () => {
  test('score increases when snake reaches food', () => {
    // Create a 5x5 game; snake starts at (2,2) heading RIGHT, food starts at (1,2)
    // We'll steer the snake LEFT toward food
    let state = createGame(5, 5);
    expect(state.status).toBe('playing');
    const initialScore = state.score;

    // Force state so snake is at (1,2) heading RIGHT and food is at (2,2)
    // by constructing a specific state:
    const craftedState: GameState = {
      status: 'playing',
      grid: { width: 5, height: 5 },
      snake: { segments: [{ x: 1, y: 2 }], direction: 'RIGHT' },
      food: { position: { x: 2, y: 2 } },
      score: 0,
    };

    const after = tick(craftedState);
    expect(after.status).toBe('playing');
    expect(after.score).toBeGreaterThan(craftedState.score);
  });
});

describe('scripted game: wall collision causes game over', () => {
  test('hitting the wall results in gameover with reason', () => {
    // Snake at right edge heading RIGHT
    const state: GameState = {
      status: 'playing',
      grid: { width: 5, height: 5 },
      snake: { segments: [{ x: 4, y: 2 }], direction: 'RIGHT' },
      food: { position: { x: 0, y: 0 } },
      score: 0,
    };

    const after = tick(state);
    expect(after.status).toBe('gameover');
    if (after.status === 'gameover') {
      expect(typeof after.reason).toBe('string');
      expect(after.reason.length).toBeGreaterThan(0);
    }
  });

  test('hitting the top wall results in gameover', () => {
    const state: GameState = {
      status: 'playing',
      grid: { width: 5, height: 5 },
      snake: { segments: [{ x: 2, y: 0 }], direction: 'UP' },
      food: { position: { x: 4, y: 4 } },
      score: 0,
    };

    const after = tick(state);
    expect(after.status).toBe('gameover');
  });
});

describe('scripted game: multi-tick sequence', () => {
  test('state progresses through multiple ticks without error', () => {
    let state = createGame(10, 10);
    expect(state.status).toBe('playing');

    // Tick 10 times, checking state is valid each time
    for (let i = 0; i < 10; i++) {
      state = tick(state);
      expect(state.status === 'playing' || state.status === 'gameover').toBe(true);
    }
  });

  test('enqueued directions are processed correctly', () => {
    const game = createGame(10, 10);
    expect(game.status).toBe('playing');

    let queue = createInputQueue('RIGHT');
    queue = enqueueDirection(queue, 'DOWN');
    queue = enqueueDirection(queue, 'LEFT');

    let gameState = game;

    // Process first direction (signature: processInput(gameState, queue))
    const result1 = processInput(gameState, queue);
    expect(result1.state).toBeDefined();
    expect(result1.queue).toBeDefined();

    // Should have consumed one direction (DOWN was first, LEFT remains)
    const { direction: d } = dequeueDirection(result1.queue);
    expect(d).toBe('LEFT');
  });

  test('gameover state does not change on further ticks', () => {
    const state: GameState = {
      status: 'gameover',
      grid: { width: 5, height: 5 },
      snake: { segments: [{ x: 5, y: 2 }], direction: 'RIGHT' },
      food: { position: { x: 0, y: 0 } },
      score: 42,
      reason: 'hit wall',
    };

    const after = tick(state);
    expect(after.status).toBe('gameover');
    expect(after.score).toBe(42);
  });
});
