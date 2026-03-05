import { describe, it, expect } from 'bun:test';
import {
  createSnake,
  moveSnake,
  growSnake,
  changeDirection,
  snakeHead,
  snakeBody,
  snakeCollidesWithSelf,
} from '../src/snake';

describe('createSnake', () => {
  it('creates snake heading RIGHT with correct body', () => {
    const snake = createSnake({ x: 5, y: 5 }, 'RIGHT', 3);
    expect(snake.body).toEqual([{ x: 5, y: 5 }, { x: 4, y: 5 }, { x: 3, y: 5 }]);
    expect(snake.direction).toBe('RIGHT');
  });

  it('creates snake heading UP with body extending DOWN', () => {
    const snake = createSnake({ x: 5, y: 5 }, 'UP', 2);
    expect(snake.body).toEqual([{ x: 5, y: 5 }, { x: 5, y: 6 }]);
  });
});

describe('moveSnake', () => {
  it('advances head in direction and drops tail', () => {
    const snake = createSnake({ x: 5, y: 5 }, 'RIGHT', 3);
    const moved = moveSnake(snake);
    expect(moved.body).toEqual([{ x: 6, y: 5 }, { x: 5, y: 5 }, { x: 4, y: 5 }]);
  });

  it('keeps the same length', () => {
    const snake = createSnake({ x: 5, y: 5 }, 'RIGHT', 3);
    expect(moveSnake(snake).body.length).toBe(3);
  });
});

describe('growSnake', () => {
  it('advances head and keeps tail', () => {
    const snake = createSnake({ x: 5, y: 5 }, 'RIGHT', 3);
    const grown = growSnake(snake);
    expect(grown.body).toEqual([{ x: 6, y: 5 }, { x: 5, y: 5 }, { x: 4, y: 5 }, { x: 3, y: 5 }]);
  });

  it('increases length by 1', () => {
    const snake = createSnake({ x: 5, y: 5 }, 'RIGHT', 3);
    expect(growSnake(snake).body.length).toBe(4);
  });
});

describe('changeDirection', () => {
  it('changes to a valid direction', () => {
    const snake = createSnake({ x: 5, y: 5 }, 'RIGHT', 3);
    expect(changeDirection(snake, 'UP').direction).toBe('UP');
  });

  it('ignores LEFT when heading RIGHT', () => {
    const snake = createSnake({ x: 5, y: 5 }, 'RIGHT', 3);
    expect(changeDirection(snake, 'LEFT').direction).toBe('RIGHT');
  });

  it('ignores DOWN when heading UP', () => {
    const snake = createSnake({ x: 5, y: 5 }, 'UP', 3);
    expect(changeDirection(snake, 'DOWN').direction).toBe('UP');
  });

  it('ignores RIGHT when heading LEFT', () => {
    const snake = createSnake({ x: 5, y: 5 }, 'LEFT', 3);
    expect(changeDirection(snake, 'RIGHT').direction).toBe('LEFT');
  });
});

describe('snakeHead', () => {
  it('returns body[0]', () => {
    const snake = createSnake({ x: 5, y: 5 }, 'RIGHT', 3);
    expect(snakeHead(snake)).toEqual({ x: 5, y: 5 });
  });
});

describe('snakeBody', () => {
  it('returns body.slice(1)', () => {
    const snake = createSnake({ x: 5, y: 5 }, 'RIGHT', 3);
    expect(snakeBody(snake)).toEqual([{ x: 4, y: 5 }, { x: 3, y: 5 }]);
  });
});

describe('snakeCollidesWithSelf', () => {
  it('returns false for a straight snake', () => {
    const snake = createSnake({ x: 5, y: 5 }, 'RIGHT', 3);
    expect(snakeCollidesWithSelf(snake)).toBe(false);
  });

  it('returns true when head overlaps a body segment', () => {
    const snake = {
      body: [{ x: 5, y: 5 }, { x: 4, y: 5 }, { x: 5, y: 5 }],
      direction: 'RIGHT' as const,
    };
    expect(snakeCollidesWithSelf(snake)).toBe(true);
  });
});
